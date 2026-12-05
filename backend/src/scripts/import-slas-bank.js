import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename } from "node:path";
import { BankQuestion } from "../models/Resources.js";
import { Admin } from "../models/Admin.js";
import { convertSlasBundle } from "../services/slas-import.js";

const dryRun = process.argv.includes("--dry-run");
try {
  const files = [
    "D:/exam-guru-slas-iq-100-en.json",
    "D:/exam-guru-slas-iq-100.json",
  ];
  const entries = [];
  for (const file of files) {
    const bytes = await readFile(file);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const report = JSON.parse(
      await readFile("../docs/import-reviews/slas-iq-100-review.json", "utf8"),
    );
    if (!JSON.stringify(report).includes(sha256))
      throw new Error("Source changed since review");
    entries.push(
      ...convertSlasBundle(
        JSON.parse(bytes.toString("utf8").replace(/^\uFEFF/, "")),
        basename(file),
        sha256,
      ),
    );
  }
  await mongoose.connect(process.env.MONGODB_URI, {
    autoIndex: false,
    autoCreate: false,
  });
  const admin = await Admin.findOne({ role: "super_admin", active: true })
    .select("_id")
    .lean();
  if (!admin) throw new Error("Active super administrator required");
  const before = await BankQuestion.countDocuments();
  const existing = await BankQuestion.find({
    importKey: { $in: entries.map((entry) => entry.importKey) },
  })
    .select("importKey")
    .lean();
  const keys = new Set(existing.map((entry) => entry.importKey));
  const pending = entries.filter((entry) => !keys.has(entry.importKey));
  const others = await BankQuestion.find({
    importKey: { $nin: entries.map((entry) => entry.importKey) },
  })
    .select("language question.text question.id")
    .lean();
  if (
    pending.some((entry) =>
      others.some(
        (other) =>
          other.language === entry.language &&
          (other.question.id === entry.question.id ||
            other.question.text.normalize("NFC").trim() ===
              entry.question.text.normalize("NFC").trim()),
      ),
    )
  )
    throw new Error(
      "Possible existing question collision; manual review required",
    );
  if (!dryRun && pending.length) {
    await BankQuestion.collection.createIndex(
      { importKey: 1 },
      { unique: true, sparse: true },
    );
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await BankQuestion.create(
          pending.map((entry) => ({
            ...entry,
            createdBy: admin._id,
            updatedBy: admin._id,
          })),
          { session, ordered: true },
        );
      });
    } finally {
      await session.endSession();
    }
  }
  const imported = await BankQuestion.find({
    importKey: { $in: entries.map((entry) => entry.importKey) },
  })
    .select("language status question.type")
    .lean();
  console.log(
    JSON.stringify({
      dryRun,
      validated: entries.length,
      before,
      pending: pending.length,
      skipped: existing.length,
      inserted: dryRun ? 0 : pending.length,
      after: await BankQuestion.countDocuments(),
      imported: imported.length,
      english: imported.filter((q) => q.language === "en").length,
      sinhala: imported.filter((q) => q.language === "si").length,
      singleMcq: imported.filter((q) => q.question.type === "single_mcq")
        .length,
      numerical: imported.filter((q) => q.question.type === "numerical").length,
      drafts: imported.filter((q) => q.status === "draft").length,
    }),
  );
} catch (error) {
  console.error(
    "Import stopped:",
    error.name,
    error.message.includes("Source changed")
      ? "Source changed since review"
      : "Validation or database check failed; no existing entries were overwritten",
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
