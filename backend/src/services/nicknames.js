import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { NicknameClaim, NicknameScope } from "../models/Nickname.js";
import { Attempt } from "../models/Attempt.js";
import { Paper } from "../models/Paper.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { nicknameInput } from "../validators/examination.js";
import { objectId } from "../validators/content.js";
import { HttpError } from "../utils/errors.js";

export const nicknameKey = (name) =>
  name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
export const nicknameClaimId = (version, name) =>
  `${version}:${createHash("sha256").update(nicknameKey(name)).digest("hex")}`;

// Additive, lazy legacy initialization: never rename or modify historical attempts.
// A per-version transaction lock serializes first-use initialization across servers.
export async function ensureNicknameScope(version, retry = 0) {
  await Promise.all([NicknameClaim.init(), NicknameScope.init()]);
  if (await NicknameScope.exists({ _id: version, ready: true })) return;
  try {
    await mongoose.connection.transaction(async (session) => {
      const scope = await NicknameScope.findOneAndUpdate(
        { _id: version },
        { $inc: { revision: 1 } },
        { upsert: true, new: true, session },
      );
      if (scope.ready) return;
      const cursor = Attempt.collection.find(
        {
          version: new mongoose.Types.ObjectId(String(version)),
          consent: true,
        },
        { session, projection: { nickname: 1, guest: 1 } },
      );
      let operations = [];
      for await (const attempt of cursor) {
        operations.push({
          updateOne: {
            filter: { _id: nicknameClaimId(version, attempt.nickname) },
            update: { $addToSet: { owners: attempt.guest } },
            upsert: true,
          },
        });
        if (operations.length === 200) {
          await NicknameClaim.collection.bulkWrite(operations, {
            session,
            ordered: true,
          });
          operations = [];
        }
      }
      if (operations.length)
        await NicknameClaim.collection.bulkWrite(operations, {
          session,
          ordered: true,
        });
      await NicknameScope.updateOne(
        { _id: version },
        { $set: { ready: true } },
        { session },
      );
    });
  } catch (error) {
    if (error.code === 11000 && retry < 2)
      return ensureNicknameScope(version, retry + 1);
    throw error;
  }
}

export async function claimNickname(version, name, guest, session) {
  // The deterministic primary key makes simultaneous starts contend atomically.
  const claim = await NicknameClaim.findOneAndUpdate(
    { _id: nicknameClaimId(version, name) },
    { $setOnInsert: { owners: [guest] } },
    { upsert: true, new: true, session },
  );
  if (!claim.owners.some((owner) => String(owner) === String(guest)))
    throw new HttpError(
      409,
      "This nickname is already used on this leaderboard. Choose another nickname or keep your result private.",
    );
}

export async function nicknameAvailability(paperId, guest, body) {
  const data = z
    .object({ nickname: nicknameInput, version: objectId })
    .strict()
    .parse(body);
  const paper = await Paper.findOne({
    _id: objectId.parse(paperId),
    status: "published",
    publishedVersion: data.version,
  })
    .select("examination category")
    .lean();
  if (!paper)
    throw new HttpError(
      409,
      "This paper changed. Reload the paper page before starting.",
    );
  const [exam, category, version] = await Promise.all([
    Examination.exists({ _id: paper.examination, status: "published" }),
    PaperCategory.exists({
      _id: paper.category,
      examinations: paper.examination,
      status: "published",
    }),
    PaperVersion.findById(data.version)
      .select("snapshot.config.leaderboard")
      .lean(),
  ]);
  if (!exam || !category || !version)
    throw new HttpError(404, "Published paper not found");
  if (!version.snapshot.config.leaderboard) return { available: true };
  await ensureNicknameScope(data.version);
  const claim = await NicknameClaim.findById(
    nicknameClaimId(data.version, data.nickname),
  ).lean();
  return {
    available:
      !claim || claim.owners.some((owner) => String(owner) === String(guest)),
  };
}
