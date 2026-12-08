import { initializePaperDrafts } from "../config/db.js";
import { z } from "zod";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import request from "supertest";
import { v2 as cloudinary } from "cloudinary";
import { parseEnv } from "../config/env.js";
import { createApp } from "../app.js";
import { Admin } from "../models/Admin.js";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { Attempt, AttemptGate, GuestSession } from "../models/Attempt.js";
import { contentService } from "../services/content.js";
import { saveBuilder, publishPaper } from "../services/paper-builder.js";
import { configInput, questionInput } from "../validators/examination.js";
import {
  BankQuestion,
  MediaAsset,
  AuditLog,
  PlatformSetting,
} from "../models/Resources.js";
import { startAttempt, expireAttempts } from "../services/attempts.js";
const database = `exam_guru_verify_${randomBytes(8).toString("hex")}`;
const deadline = setTimeout(() => {
  console.error(
    "Verification timed out; isolated verification database may remain.",
  );
  process.exit(1);
}, 90000);
let connected = false;
const uploadedMedia = [];
try {
  const env = { ...parseEnv(process.env), NODE_ENV: "test" };
  const uri = new URL(process.env.VERIFY_MONGODB_URI || env.MONGODB_URI);
  uri.pathname = `/${database}`;
  await mongoose.connect(uri.toString(), { serverSelectionTimeoutMS: 10000 });
  connected = true;
  mongoose.set("sanitizeFilter", true);
  await Promise.all(
    [
      Admin,
      Examination,
      PaperCategory,
      Paper,
      PaperVersion,
      Attempt,
      AttemptGate,
      GuestSession,
      BankQuestion,
      MediaAsset,
      AuditLog,
      PlatformSetting,
    ].map((model) => model.init()),
  );
  const password = randomBytes(20).toString("hex");
  const admin = await Admin.create({
    email: "verify@example.com",
    name: "Verification Admin",
    passwordHash: await bcrypt.hash(password, 4),
    role: "super_admin",
  });
  const app = createApp(env, {
    ready: () => true,
    logging: false,
    onError: (error) => {
      if (!error.status && !(error instanceof z.ZodError))
        console.error({ name: error.name, diagnostic: error.message });
    },
  });
  const adminAgent = request.agent(app);
  const guest = request.agent(app);
  const other = request.agent(app);
  const write = (agent, method, path) =>
    agent[method](`/api/v1${path}`)
      .set("Origin", env.FRONTEND_URL)
      .set("X-Exam-Guru", "1");
  assert.equal(
    (
      await write(adminAgent, "post", "/admin/auth/login").send({
        email: admin.email,
        password,
      })
    ).status,
    200,
  );
  const service = contentService();
  const localized = (value) => ({ en: value, si: "" });
  const exam = await service.create(
    "examinations",
    {
      title: localized("Verification exam"),
      shortDescription: localized("Original sample"),
      description: localized("Isolated automated verification"),
      slug: "verification-exam",
      status: "published",
    },
    admin._id,
  );
  const category = await service.create(
    "categories",
    {
      title: localized("Model Papers"),
      description: localized("Original practice"),
      slug: "model-papers",
      examination: String(exam._id),
      status: "published",
    },
    admin._id,
  );
  const paper = await service.create(
    "papers",
    {
      examination: String(exam._id),
      category: String(category._id),
      title: localized("Verification paper"),
      description: localized("Original sample"),
      slug: "verification-paper",
      durationMinutes: 1,
    },
    admin._id,
  );
  await Paper.collection.updateOne(
    { _id: paper._id },
    { $unset: { draftRevision: "" } },
  );
  await initializePaperDrafts();
  assert.equal((await Paper.findById(paper._id).lean()).draftRevision, 0);
  assert.equal(
    (await request(app).get(`/api/v1/papers/${paper._id}`)).status,
    404,
  );
  const questions = [
    {
      id: "q1",
      type: "single_mcq",
      text: "2+2?",
      marks: 2,
      options: [
        { id: "a", text: "4" },
        { id: "b", text: "5" },
      ],
      correctOptionIds: ["a"],
      explanation: "Four",
    },
    {
      id: "q2",
      type: "short_answer",
      text: "Longest river?",
      marks: 2,
      acceptedAnswers: ["Mahaweli River", "මහවැලි ගඟ"],
      explanation: "Mahaweli",
    },
    {
      id: "q3",
      type: "multiple_mcq",
      text: "Even numbers?",
      marks: 2,
      options: [
        { id: "a", text: "2" },
        { id: "b", text: "3" },
        { id: "c", text: "4" },
      ],
      correctOptionIds: ["a", "c"],
    },
    {
      id: "q4",
      type: "numerical",
      text: "10/3?",
      marks: 2,
      acceptedValue: 3.33,
      tolerance: 0.01,
    },
  ].map((question) => questionInput.parse(question));
  const config = configInput.parse({ maxAttempts: 2 });
  const draft = await saveBuilder(
    String(paper._id),
    { revision: 0, config, questions },
    admin._id,
  );
  const published = await publishPaper(
    String(paper._id),
    draft.revision,
    admin._id,
  );
  const publicResponse = await request(app).get(`/api/v1/papers/${paper._id}`);
  assert.equal(publicResponse.status, 200);
  assert(!JSON.stringify(publicResponse.body).includes("correctOptionIds"));
  assert(!JSON.stringify(publicResponse.body).includes("acceptedAnswers"));
  const cookieResponse = await write(guest, "post", "/guest");
  assert.equal(cookieResponse.status, 200);
  assert(cookieResponse.headers["set-cookie"][0].includes("HttpOnly"));
  const startBody = {
    nickname: "Verification candidate",
    acknowledged: true,
    consent: true,
  };
  const concurrentStarts = await Promise.all([
    write(guest, "post", `/papers/${paper._id}/attempts`).send(startBody),
    write(guest, "post", `/papers/${paper._id}/attempts`).send(startBody),
  ]);
  assert.equal(
    concurrentStarts[0].status,
    201,
    JSON.stringify(concurrentStarts[0].body),
  );
  assert.equal(
    concurrentStarts[1].status,
    201,
    JSON.stringify(concurrentStarts[1].body),
  );
  assert.equal(concurrentStarts[0].body.id, concurrentStarts[1].body.id);
  const start = concurrentStarts[0];
  if (start.status === 500)
    await startAttempt(
      String(paper._id),
      (await GuestSession.findOne())._id,
      startBody,
    );
  assert.equal(start.status, 201, JSON.stringify(start.body));
  let attempt = start.body;
  const resume = await write(
    guest,
    "post",
    `/papers/${paper._id}/attempts`,
  ).send(startBody);
  assert.equal(resume.body.id, attempt.id);
  assert.equal(await Attempt.countDocuments(), 1);
  await write(other, "post", "/guest");
  assert.equal((await other.get(`/api/v1/attempts/${attempt.id}`)).status, 404);
  assert(!JSON.stringify(attempt).includes("correctOptionIds"));
  assert(!JSON.stringify(attempt).includes("acceptedAnswers"));
  assert.equal(
    (
      await write(guest, "patch", `/attempts/${attempt.id}`).send({
        revision: 99,
        answer: ["a"],
      })
    ).status,
    409,
  );
  const answers = [["a"], " MAHAWELI   river ", ["c", "a"], "3.33"];
  for (let index = 0; index < answers.length; index++) {
    const response = await write(
      guest,
      "patch",
      `/attempts/${attempt.id}`,
    ).send({
      revision: attempt.revision,
      answer: answers[index],
      ...(index < answers.length - 1 ? { navigateTo: index + 1 } : {}),
    });
    assert.equal(response.status, 200, JSON.stringify(response.body));
    attempt = response.body;
  }
  const recovery = await guest.get(`/api/v1/attempts/${attempt.id}`);
  assert.deepEqual(recovery.body.answers.q3, ["c", "a"]);
  assert.equal(recovery.headers["cache-control"], "no-store");
  const submissions = await Promise.all([
    write(guest, "post", `/attempts/${attempt.id}/submit`),
    write(guest, "post", `/attempts/${attempt.id}/submit`),
  ]);
  submissions.forEach((response) => {
    assert.equal(response.status, 200, JSON.stringify(response.body));
    assert.equal(response.body.result.finalMarks, 8);
  });
  const review = await guest.get(`/api/v1/attempts/${attempt.id}/review`);
  assert.equal(review.status, 200);
  assert.equal(review.body.review[0].correctOptionIds[0], "a");
  const leaderboard = await request(app).get(
    `/api/v1/papers/${paper._id}/leaderboard`,
  );
  assert.equal(leaderboard.body.items.length, 1);
  assert(!JSON.stringify(leaderboard.body).includes("guest"));
  assert.equal(leaderboard.body.items[0].finalMarks, 8);
  assert.equal(
    (
      await write(guest, "patch", `/attempts/${attempt.id}`).send({
        revision: attempt.revision,
        answer: ["b"],
      })
    ).status,
    409,
  );
  // New publication must preserve historical marking and independently gate review disclosure.
  const nextConfig = configInput.parse({
    allowBack: false,
    allowJump: false,
    allowSkip: false,
    maxAttempts: 1,
    showCorrectAnswers: false,
  });
  const nextDraft = await saveBuilder(
    String(paper._id),
    {
      revision: published.revision,
      config: nextConfig,
      questions: [
        { ...questions[0], correctOptionIds: ["b"] },
        ...questions.slice(1),
      ],
    },
    admin._id,
  );
  await publishPaper(String(paper._id), nextDraft.revision, admin._id);
  assert.equal(
    (await guest.get(`/api/v1/attempts/${attempt.id}`)).body.result.finalMarks,
    8,
  );
  assert.equal(
    (await request(app).get(`/api/v1/papers/${paper._id}/leaderboard`)).body
      .items.length,
    0,
  );
  const fresh = await write(
    other,
    "post",
    `/papers/${paper._id}/attempts`,
  ).send({ ...startBody, consent: false });
  assert.equal(fresh.status, 201);
  let restricted = fresh.body;
  assert.equal(
    (
      await write(other, "patch", `/attempts/${restricted.id}`).send({
        revision: restricted.revision,
        navigateTo: 1,
      })
    ).status,
    403,
  );
  restricted = (
    await write(other, "patch", `/attempts/${restricted.id}`).send({
      revision: restricted.revision,
      answer: ["b"],
      navigateTo: 1,
    })
  ).body;
  assert.equal(
    (
      await write(other, "patch", `/attempts/${restricted.id}`).send({
        revision: restricted.revision,
        navigateTo: 0,
      })
    ).status,
    403,
  );
  await Attempt.updateOne(
    { _id: restricted.id },
    { $set: { expiresAt: new Date(Date.now() - 1000) } },
  );
  assert.equal(
    (
      await write(other, "patch", `/attempts/${restricted.id}`).send({
        revision: restricted.revision,
        answer: "Mahaweli River",
      })
    ).status,
    409,
  );
  const expired = await other.get(`/api/v1/attempts/${restricted.id}`);
  assert.equal(expired.body.status, "finalized");
  assert.equal(expired.body.result.finalMarks, 2);
  const hiddenReview = await other.get(
    `/api/v1/attempts/${restricted.id}/review`,
  );
  assert.equal(hiddenReview.status, 200);
  assert(
    !JSON.stringify(hiddenReview.body.review).includes("correctOptionIds"),
  );
  assert(!JSON.stringify(hiddenReview.body.review).includes("explanation"));
  assert.equal(
    (
      await write(other, "post", `/papers/${paper._id}/attempts`).send(
        startBody,
      )
    ).status,
    403,
  );
  assert.equal(await PaperVersion.countDocuments(), 2);
  assert.equal(await Attempt.countDocuments({ status: "finalized" }), 2);
  const thirdPaper = await Paper.findById(paper._id).lean();
  const randomized = await saveBuilder(
    String(paper._id),
    {
      revision: thirdPaper.draftRevision,
      config: configInput.parse({
        randomizeQuestions: true,
        randomizeOptions: true,
      }),
      questions,
    },
    admin._id,
  );
  await publishPaper(String(paper._id), randomized.revision, admin._id);
  const randomGuest = request.agent(app);
  await write(randomGuest, "post", "/guest");
  const randomizedStart = await write(
    randomGuest,
    "post",
    "/papers/" + paper._id + "/attempts",
  ).send(startBody);
  assert.equal(randomizedStart.status, 201);
  const randomizedReload = await randomGuest.get(
    "/api/v1/attempts/" + randomizedStart.body.id,
  );
  assert.deepEqual(randomizedReload.body.order, randomizedStart.body.order);
  assert.deepEqual(
    randomizedReload.body.question.options,
    randomizedStart.body.question.options,
  );
  await Attempt.updateOne(
    { _id: randomizedStart.body.id },
    { $set: { expiresAt: new Date(Date.now() - 1000) } },
  );
  await expireAttempts();
  assert.equal(
    (await Attempt.findById(randomizedStart.body.id).lean()).status,
    "finalized",
  );
  const bankCreated = await write(
    adminAgent,
    "post",
    "/admin/question-bank",
  ).send({ question: questions[0], language: "en", tags: ["arithmetic"] });
  assert.equal(bankCreated.status, 201);
  assert.equal(
    (await adminAgent.get("/api/v1/admin/question-bank")).body.total,
    1,
  );
  const settingsBefore = await adminAgent.get("/api/v1/admin/settings");
  assert.equal(settingsBefore.status, 200);
  assert.equal(
    (
      await write(adminAgent, "put", "/admin/settings").send({
        revision: settingsBefore.body.revision,
        value: {
          contactEmail: "verify@example.com",
          about: "Original verification content",
          privacy: "",
          terms: "",
        },
      })
    ).status,
    200,
  );
  assert.equal(
    (await request(app).get("/api/v1/settings")).body.contactEmail,
    "verify@example.com",
  );
  const analytics = await adminAgent.get("/api/v1/admin/analytics");
  assert.equal(analytics.status, 200);
  assert.equal(analytics.body.finalized, 3);
  const exported = await adminAgent.get("/api/v1/admin/attempt-export");
  assert.equal(exported.status, 200);
  assert(exported.headers["content-type"].includes("text/csv"));
  assert.equal((await adminAgent.get("/api/v1/admin/media")).status, 200);
  const fakeImage = await write(adminAgent, "post", "/admin/media").attach(
    "image",
    Buffer.from("not a real image"),
    { filename: "fake.png", contentType: "image/png" },
  );
  assert.equal(fakeImage.status, 400);
  const editorPassword = randomBytes(20).toString("hex");
  const editor = await write(adminAgent, "post", "/admin/administrators").send({
    name: "Question Editor",
    email: "editor@example.com",
    password: editorPassword,
    role: "question_editor",
  });
  assert.equal(editor.status, 201);
  const editorAgent = request.agent(app);
  assert.equal(
    (
      await write(editorAgent, "post", "/admin/auth/login").send({
        email: "editor@example.com",
        password: editorPassword,
      })
    ).status,
    200,
  );
  assert.equal(
    (await editorAgent.get("/api/v1/admin/question-bank")).status,
    200,
  );
  assert.equal((await editorAgent.get("/api/v1/admin/settings")).status, 403);
  assert.equal((await editorAgent.get("/api/v1/admin/analytics")).status, 403);
  assert.equal((await editorAgent.get("/api/v1/admin/media")).status, 200);
  assert.equal((await write(request(app), "post", "/admin/media")).status, 401);
  assert.equal(
    (
      await write(editorAgent, "post", "/admin/media").attach(
        "image",
        Buffer.from("invalid"),
        { filename: "invalid.png", contentType: "image/png" },
      )
    ).status,
    400,
  );
  if (process.env.VERIFY_CLOUDINARY_UPLOAD === "1") {
    const uploaded = await write(editorAgent, "post", "/admin/media").attach(
      "image",
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        "base64",
      ),
      { filename: "verification.png", contentType: "image/png" },
    );
    if (uploaded.body.item?.publicId)
      uploadedMedia.push(uploaded.body.item.publicId);
    assert.equal(
      uploaded.status,
      201,
      "Authenticated Cloudinary upload must succeed",
    );
    assert.match(uploaded.body.item.url, /^https:\/\//);
    assert.equal(uploaded.body.item.width, 1);
    assert.equal(uploaded.body.item.height, 1);
    assert.equal(
      await MediaAsset.countDocuments({
        publicId: uploaded.body.item.publicId,
      }),
      1,
    );
    console.log(
      "Cloudinary authenticated question-editor upload and media persistence verified.",
    );
  }
  assert.equal(
    (
      await write(
        adminAgent,
        "patch",
        "/admin/administrators/" + editor.body.id,
      ).send({ active: false, role: "question_editor" })
    ).status,
    204,
  );
  assert.equal(
    (await editorAgent.get("/api/v1/admin/question-bank")).status,
    401,
  );
  const logs = await adminAgent.get("/api/v1/admin/audit-logs");
  assert.equal(logs.status, 200);
  assert(logs.body.total > 0);
  const firstAttempt = await Attempt.findOne({
    status: "finalized",
    consent: true,
    version: published.version,
  })
    .select("_id")
    .lean();
  assert.equal(
    (
      await write(
        adminAgent,
        "patch",
        "/admin/attempts/" + firstAttempt._id + "/moderation",
      ).send({
        excluded: true,
        hiddenNickname: true,
        reason: "Isolated moderation check",
      })
    ).status,
    200,
  );
  const historicalBoard = await request(app).get(
    "/api/v1/papers/" + paper._id + "/leaderboard?version=" + published.version,
  );
  assert.equal(historicalBoard.body.items.length, 0);
  assert.equal((await request(app).get("/api/v1/sitemap.xml")).status, 200);
  console.log(
    JSON.stringify({
      verified: true,
      checks: [
        "real admin login",
        "builder save and publish",
        "guest ownership",
        "duplicate attempt resume",
        "answer-key privacy",
        "stale write rejection",
        "all four marking types",
        "refresh recovery",
        "concurrent idempotent submission",
        "review disclosure",
        "leaderboard version isolation",
        "historical results",
        "restricted navigation",
        "timeout finalization",
        "late answer rejection",
        "attempt limits",
        "question bank",
        "platform settings",
        "analytics",
        "image validation",
        "administrator role permissions",
        "deactivation revocation",
        "audit history",
        "legacy paper migration",
        "stable randomized recovery",
        "closed-browser expiration job",
      ],
      liveUserDatabaseUntouched: true,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      verified: false,
      type: error.name,
      message: error.message?.replace(/mongodb[^\s]+/g, "[redacted]"),
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  for (const publicId of uploadedMedia) {
    try {
      assert(publicId.startsWith("exam-guru/"));
      const removed = await cloudinary.uploader.destroy(publicId, {
        invalidate: true,
      });
      assert.equal(removed.result, "ok");
      console.log("Temporary Cloudinary verification image removed.");
    } catch {
      console.error("Temporary Cloudinary verification image cleanup failed.");
      process.exitCode = 1;
    }
  }
  if (connected) {
    if (
      mongoose.connection.name !== database ||
      !/^exam_guru_verify_[a-f0-9]{16}$/.test(database)
    ) {
      console.error("Refusing unsafe verification cleanup");
      process.exitCode = 1;
    } else await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
}
