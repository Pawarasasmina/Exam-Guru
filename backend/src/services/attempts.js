import mongoose from "mongoose";
import { randomInt } from "node:crypto";
import { Attempt, AttemptGate } from "../models/Attempt.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { publicPaper } from "./paper-builder.js";
import { markPaper, answered } from "./marking.js";
import { HttpError } from "../utils/errors.js";
import { nicknameInput } from "../validators/examination.js";
import { objectId } from "../validators/content.js";
import { z } from "zod";
import { claimNickname, ensureNicknameScope } from "./nicknames.js";
const startInput = z
  .object({
    nickname: nicknameInput,
    acknowledged: z.literal(true),
    consent: z.boolean().default(false),
  })
  .strict();
const changeInput = z
  .object({
    revision: z.number().int().min(0),
    answer: z
      .union([z.string().max(2000), z.array(z.string().max(80)).max(20)])
      .optional(),
    flagged: z.boolean().optional(),
    navigateTo: z.number().int().min(0).optional(),
  })
  .strict();
export function shuffle(items) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
const getVersion = (attempt, session) =>
  PaperVersion.findById(attempt.version).select("+snapshot").session(session);
async function lockAttempt(id, guest, session) {
  const filter = { _id: id, ...(guest ? { guest } : {}) };
  const attempt = await Attempt.findOneAndUpdate(
    filter,
    { $inc: { lockVersion: 1 } },
    { new: true, session },
  );
  if (!attempt) throw new HttpError(404, "Attempt not found");
  return attempt;
}
async function finalize(attempt, version, now, session) {
  if (attempt.status === "finalized") return;
  attempt.submittedAt = new Date(Math.min(+now, +attempt.expiresAt));
  attempt.finalizedAt = now;
  attempt.completionDurationSeconds = Math.min(
    attempt.durationSeconds,
    Math.max(0, Math.ceil((attempt.submittedAt - attempt.startedAt) / 1000)),
  );
  attempt.result = markPaper(
    version.snapshot.questions,
    attempt.answers,
    version.snapshot.config,
  );
  attempt.status = "finalized";
  attempt.revision++;
  await attempt.save({ session });
  await AttemptGate.updateOne(
    { guest: attempt.guest, paper: attempt.paper, activeAttempt: attempt._id },
    { $set: { activeAttempt: null, lastCompletedAt: attempt.submittedAt } },
    { session },
  );
}
export function validateAnswer(question, value) {
  if (question.type.endsWith("mcq")) {
    if (
      !Array.isArray(value) ||
      new Set(value).size !== value.length ||
      value.some(
        (id) => !question.options.some((option) => option.id === id),
      ) ||
      (question.type === "single_mcq" && value.length > 1)
    )
      throw new HttpError(400, "Select valid answer options");
  } else if (typeof value !== "string" || value.length > question.maxLength)
    throw new HttpError(
      400,
      `Answer must be at most ${question.maxLength} characters`,
    );
  return value;
}
export function canNavigate(attempt, config, target, currentAnswered) {
  if (target < 0 || target >= attempt.order.length) return false;
  if (target === attempt.current) return true;
  if (!config.allowBack && target !== attempt.current + 1) return false;
  if (!config.allowJump && Math.abs(target - attempt.current) !== 1)
    return false;
  if (
    !config.allowSkip &&
    target > attempt.current &&
    (!currentAnswered || target > attempt.current + 1)
  )
    return false;
  return true;
}
export function attemptView(attempt, version, attemptCount = null) {
  const snapshot = version.snapshot;
  const config = snapshot.config;
  const id = attempt.order[attempt.current];
  const original = snapshot.questions.find((question) => question.id === id);
  const options = original?.options || [];
  const question =
    attempt.status === "active" && original
      ? {
          id,
          type: original.type,
          text: original.text,
          imageUrl: original.imageUrl,
          marks: original.marks,
          maxLength: original.maxLength,
          options: (
            attempt.optionOrder[id] || options.map((option) => option.id)
          ).map((optionId) => options.find((option) => option.id === optionId)),
        }
      : null;
  const result =
    attempt.status === "finalized" && config.showResults
      ? { ...attempt.result, details: undefined }
      : null;
  return {
    id: String(attempt._id),
    paper: String(attempt.paper),
    version: String(attempt.version),
    title: snapshot.title,
    examinationTitle: snapshot.examinationTitle,
    nickname: attempt.nickname,
    consent: attempt.consent,
    status: attempt.status,
    revision: attempt.revision,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    durationSeconds: attempt.durationSeconds,
    completionDurationSeconds: attempt.completionDurationSeconds,
    lastSavedAt: attempt.lastSavedAt,
    serverNow: new Date(),
    current: attempt.current,
    order: attempt.order,
    answers: attempt.answers,
    flags: attempt.flags,
    visited: attempt.visited,
    question,
    config,
    questionCount: attempt.order.length,
    attemptsRemaining:
      config.maxAttempts !== null && attemptCount !== null
        ? Math.max(0, config.maxAttempts - attemptCount)
        : null,
    result,
  };
}
export async function startAttempt(paperId, guest, body, collisionRetries = 0) {
  const data = startInput.parse(body);
  const { paper, version } = await publicPaper(paperId);
  if (version.snapshot.config.leaderboard && data.consent)
    await ensureNicknameScope(version._id);
  const outcome = await mongoose.connection
    .transaction(async (session) => {
      const now = new Date();
      const gate = await AttemptGate.findOneAndUpdate(
        { guest, paper: paper._id },
        { $inc: { revision: 1 }, $setOnInsert: { count: 0 } },
        { upsert: true, new: true, session, setDefaultsOnInsert: true },
      );
      if (gate.activeAttempt) {
        const existing = await lockAttempt(gate.activeAttempt, guest, session);
        const previousVersion = await getVersion(existing, session);
        if (existing.status === "active" && +existing.expiresAt > +now)
          return attemptView(existing, previousVersion);
        await finalize(existing, previousVersion, now, session);
      }
      const config = version.snapshot.config;
      if (config.maxAttempts !== null && gate.count >= config.maxAttempts)
        return { failure: "You have reached the attempt limit for this paper" };
      const last = await AttemptGate.findById(gate._id).session(session);
      if (
        last.lastCompletedAt &&
        +now - +last.lastCompletedAt < config.cooldownMinutes * 60000
      )
        return {
          failure: "Please wait for the paper cooldown before retrying",
        };
      const questions = version.snapshot.questions;
      const order = config.randomizeQuestions
        ? shuffle(questions.map((q) => q.id))
        : questions.map((q) => q.id);
      const optionOrder = Object.fromEntries(
        questions.map((q) => [
          q.id,
          config.randomizeOptions
            ? shuffle(q.options.map((o) => o.id))
            : q.options.map((o) => o.id),
        ]),
      );
      const durationSeconds = version.snapshot.durationSeconds;
      if (config.leaderboard && data.consent)
        await claimNickname(version._id, data.nickname, guest, session);
      const [attempt] = await Attempt.create(
        [
          {
            guest,
            paper: paper._id,
            version: version._id,
            nickname: data.nickname,
            consent: config.leaderboard && data.consent,
            startedAt: now,
            expiresAt: new Date(+now + durationSeconds * 1000),
            lastSavedAt: now,
            durationSeconds,
            order,
            optionOrder,
            visited: [order[0]],
          },
        ],
        { session },
      );
      await AttemptGate.updateOne(
        { _id: gate._id },
        { $set: { activeAttempt: attempt._id }, $inc: { count: 1 } },
        { session },
      );
      return attemptView(attempt, version, gate.count + 1);
    })
    .catch((error) => {
      if (error.code === 11000 && collisionRetries < 2)
        return startAttempt(paperId, guest, body, collisionRetries + 1);
      throw error;
    });
  if (outcome.failure) throw new HttpError(403, outcome.failure);
  return outcome;
}
export async function readAttempt(id, guest) {
  objectId.parse(id);
  return mongoose.connection.transaction(async (session) => {
    const attempt = await lockAttempt(id, guest, session);
    const version = await getVersion(attempt, session);
    if (attempt.status === "active" && +attempt.expiresAt <= Date.now())
      await finalize(attempt, version, new Date(), session);
    const gate = await AttemptGate.findOne({
      guest: attempt.guest,
      paper: attempt.paper,
    }).session(session);
    return attemptView(attempt, version, gate?.count);
  });
}
export async function changeAttempt(id, guest, body) {
  objectId.parse(id);
  const data = changeInput.parse(body);
  const result = await mongoose.connection.transaction(async (session) => {
    const attempt = await lockAttempt(id, guest, session);
    const version = await getVersion(attempt, session);
    const now = new Date();
    if (attempt.status !== "active")
      throw new HttpError(409, "This examination has already finished");
    if (+attempt.expiresAt <= +now) {
      await finalize(attempt, version, now, session);
      return { expired: true };
    }
    if (data.revision !== attempt.revision)
      throw new HttpError(
        409,
        "Answers changed in another request. Reload the saved attempt.",
      );
    const questionId = attempt.order[attempt.current];
    const question = version.snapshot.questions.find(
      (q) => q.id === questionId,
    );
    const config = version.snapshot.config;
    if (data.answer !== undefined) {
      attempt.answers[questionId] = validateAnswer(question, data.answer);
      attempt.markModified("answers");
    }
    if (data.flagged !== undefined) {
      if (!config.allowFlag) throw new HttpError(403, "Flagging is disabled");
      attempt.flags = data.flagged
        ? [...new Set([...attempt.flags, questionId])]
        : attempt.flags.filter((value) => value !== questionId);
    }
    if (data.navigateTo !== undefined) {
      if (
        !canNavigate(
          attempt,
          config,
          data.navigateTo,
          answered(attempt.answers[questionId]),
        )
      )
        throw new HttpError(
          403,
          "This question cannot be accessed under the paper navigation rules",
        );
      attempt.current = data.navigateTo;
      attempt.visited = [
        ...new Set([...attempt.visited, attempt.order[attempt.current]]),
      ];
    }
    attempt.revision++;
    attempt.lastSavedAt = now;
    await attempt.save({ session });
    return attemptView(attempt, version);
  });
  if (result.expired)
    throw new HttpError(
      409,
      "Time expired. Only answers received before the deadline were marked.",
    );
  return result;
}
export async function submitAttempt(id, guest = null) {
  objectId.parse(String(id));
  return mongoose.connection.transaction(async (session) => {
    const attempt = await lockAttempt(id, guest, session);
    const version = await getVersion(attempt, session);
    await finalize(attempt, version, new Date(), session);
    const gate = await AttemptGate.findOne({
      guest: attempt.guest,
      paper: attempt.paper,
    }).session(session);
    return attemptView(attempt, version, gate?.count);
  });
}
export async function reviewAttempt(id, guest) {
  const view = await readAttempt(id, guest);
  if (
    view.status !== "finalized" ||
    !view.config.allowReview ||
    !view.config.showResults
  )
    throw new HttpError(403, "Answer review is not available for this attempt");
  const [attempt, version] = await Promise.all([
    Attempt.findOne({ _id: id, guest }).lean(),
    PaperVersion.findById(view.version).select("+snapshot").lean(),
  ]);
  return {
    ...view,
    review: attempt.order.map((id) => {
      const q = version.snapshot.questions.find((q) => q.id === id);
      const detail = attempt.result.details.find(
        (item) => item.questionId === id,
      );
      return {
        id,
        type: q.type,
        text: q.text,
        imageUrl: q.imageUrl,
        options: q.options,
        marks: q.marks,
        answer: attempt.answers[id] ?? null,
        ...detail,
        ...(view.config.showCorrectAnswers
          ? {
              correctOptionIds: q.correctOptionIds,
              acceptedAnswers: q.acceptedAnswers,
              acceptedValue: q.acceptedValue,
              tolerance: q.tolerance,
              explanation: q.explanation,
            }
          : {}),
      };
    }),
  };
}
export async function expireAttempts() {
  const pending = await Attempt.find({
    status: "active",
    expiresAt: mongoose.trusted({ $lte: new Date() }),
  })
    .select("_id")
    .limit(50)
    .lean();
  for (const attempt of pending) await submitAttempt(String(attempt._id));
}
