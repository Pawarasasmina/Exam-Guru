import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { parseEnv } from "../config/env.js";

const database = `exam_guru_verify_${randomBytes(8).toString("hex")}`;
let stage = "connect";
const mark = (value) => {
  stage = value;
  console.log(`Nickname verification: ${stage}`);
};
const deadline = setTimeout(() => {
  console.error(
    `Nickname verification timed out at ${stage}; temporary database ${database} may remain.`,
  );
  process.exit(1);
}, 120000);
let connected = false;
try {
  mark("parse environment");
  const env = { ...parseEnv(process.env), NODE_ENV: "test" };
  const uri = process.env.VERIFY_MONGODB_URI || env.MONGODB_URI;
  mark("connect");
  await mongoose.connect(uri, {
    dbName: database,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 20000,
    autoCreate: false,
    autoIndex: false,
  });
  connected = true;
  const { createApp } = await import("../app.js");
  const { Examination } = await import("../models/Examination.js");
  const { PaperCategory } = await import("../models/PaperCategory.js");
  const { Paper } = await import("../models/Paper.js");
  const { PaperVersion } = await import("../models/PaperVersion.js");
  const { Attempt, AttemptGate, GuestSession } =
    await import("../models/Attempt.js");
  const { NicknameClaim, NicknameScope } =
    await import("../models/Nickname.js");
  const { contentService } = await import("../services/content.js");
  const { saveBuilder, publishPaper } =
    await import("../services/paper-builder.js");
  const { configInput, questionInput } =
    await import("../validators/examination.js");
  mongoose.set("sanitizeFilter", true);
  mark("initialize isolated collections");
  await Promise.all(
    [
      Examination,
      PaperCategory,
      Paper,
      PaperVersion,
      Attempt,
      AttemptGate,
      GuestSession,
      NicknameClaim,
      NicknameScope,
    ].map(async (model) => {
      await model.createCollection();
      await model.createIndexes();
    }),
  );
  mark("author isolated paper");
  const service = contentService();
  const admin = new mongoose.Types.ObjectId();
  const fields = {
    title: { en: "Nickname verification", si: "" },
    description: { en: "Verification only", si: "" },
    slug: "nickname-verification",
    status: "published",
  };
  const exam = await service.create(
    "examinations",
    { ...fields, shortDescription: fields.description },
    admin,
  );
  const category = await service.create("categories", fields, admin);
  await PaperCategory.collection.updateOne(
    { _id: category._id },
    { $set: { examinations: [exam._id] } },
  );
  const paper = await service.create(
    "papers",
    {
      ...fields,
      status: "draft",
      examination: String(exam._id),
      category: String(category._id),
      durationMinutes: 30,
    },
    admin,
  );
  const saved = await saveBuilder(
    String(paper._id),
    {
      revision: 0,
      config: configInput.parse({ leaderboard: true }),
      questions: [
        questionInput.parse({
          id: "q1",
          type: "short_answer",
          text: "Write four",
          marks: 1,
          acceptedAnswers: ["four"],
        }),
      ],
    },
    admin,
  );
  const publication = await publishPaper(
    String(paper._id),
    saved.revision,
    admin,
  );
  const app = createApp(env, { ready: () => true, logging: false });
  mark("availability and concurrent starts");
  const a = request.agent(app),
    b = request.agent(app),
    c = request.agent(app);
  const write = (agent, path) =>
    agent
      .post(`/api/v1${path}`)
      .set("Origin", env.FRONTEND_URL)
      .set("X-Exam-Guru", "1");
  for (const agent of [a, b, c])
    assert.equal((await write(agent, "/guest")).status, 200);
  const check = (agent, nickname, version = String(publication.version)) =>
    write(agent, `/papers/${paper._id}/nickname-availability`).send({
      nickname,
      version,
    });
  const initialChecks = await Promise.all([
    check(a, "Pawara"),
    check(b, " PAWARA "),
  ]);
  assert.deepEqual(
    initialChecks.map((response) => response.status),
    [200, 200],
  );
  assert(initialChecks.every((response) => response.body.available === true));
  assert.equal(
    await NicknameClaim.countDocuments(),
    0,
    "Availability must not reserve names",
  );
  const attempts = await Promise.all(
    [a, b].map((agent) =>
      write(agent, `/papers/${paper._id}/attempts`).send({
        nickname: "Pawara",
        acknowledged: true,
        consent: true,
      }),
    ),
  );
  assert.deepEqual(
    attempts.map((response) => response.status).sort(),
    [201, 409],
  );
  const winner = attempts[0].status === 201 ? a : b;
  const loser = winner === a ? b : a;
  assert.deepEqual((await check(winner, "pawara")).body, { available: true });
  assert.deepEqual((await check(loser, "pawara")).body, { available: false });
  const resumed = await write(winner, `/papers/${paper._id}/attempts`).send({
    nickname: "Pawara",
    acknowledged: true,
    consent: true,
  });
  assert.equal(
    resumed.body.id,
    attempts.find((response) => response.status === 201).body.id,
  );
  assert.equal(
    (
      await write(loser, `/papers/${paper._id}/attempts`).send({
        nickname: "Pawara",
        acknowledged: true,
        consent: false,
      })
    ).status,
    201,
  );
  assert.equal(
    (
      await write(
        request(app),
        `/papers/${paper._id}/nickname-availability`,
      ).send({ nickname: "Pawara", version: String(publication.version) })
    ).status,
    401,
  );
  const second = await publishPaper(
    String(paper._id),
    publication.revision,
    admin,
  );
  mark("version isolation and legacy initialization");
  // Seed historical duplicates as legacy data; initialization must preserve both owners and attempts.
  const guests = await GuestSession.find().lean();
  const legacy = guests.slice(0, 2).map((guest) => ({
    _id: new mongoose.Types.ObjectId(),
    guest: guest._id,
    version: new mongoose.Types.ObjectId(String(second.version)),
    paper: paper._id,
    consent: true,
    nickname: "Legacy Name",
    status: "finalized",
    result: { finalMarks: 1 },
  }));
  await Attempt.collection.insertMany(legacy);
  const before = JSON.stringify(
    await Attempt.collection.find({ nickname: "Legacy Name" }).toArray(),
  );
  assert.equal(
    (await check(c, "Pawara", String(second.version))).body.available,
    true,
    "Names are version scoped",
  );
  assert.equal(
    (await check(c, "Legacy Name", String(second.version))).body.available,
    false,
  );
  for (const owner of [a, b])
    assert.equal(
      (await check(owner, "Legacy Name", String(second.version))).body
        .available,
      true,
    );
  assert.equal(
    JSON.stringify(
      await Attempt.collection.find({ nickname: "Legacy Name" }).toArray(),
    ),
    before,
    "Historical attempts must not change",
  );
  assert.equal(await NicknameClaim.countDocuments(), 2);
  console.log(
    JSON.stringify({
      verified: true,
      checks: [
        "debounced-check API contract",
        "no reservation on check",
        "atomic concurrent starts",
        "owned-session retry",
        "private-name reuse",
        "version isolation",
        "additive legacy preservation",
        "unauthenticated rejection",
      ],
      userDatabaseUntouched: true,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      verified: false,
      type: error.name,
      message:
        error.name === "AssertionError"
          ? error.message
          : "Nickname verification failed; no credentials logged.",
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  if (
    connected &&
    mongoose.connection.name === database &&
    /^exam_guru_verify_[a-f0-9]{16}$/.test(database)
  )
    await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
