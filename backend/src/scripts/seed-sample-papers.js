import mongoose from "mongoose";
import { parseEnv } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import { Admin } from "../models/Admin.js";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";
import { contentService } from "../services/content.js";
import { samplePaperDraft } from "../services/sample-papers.js";
const dryRun = process.argv.includes("--dry-run");
const deadline = setTimeout(() => {
  console.error("Sample draft setup timed out; it is safe to rerun.");
  process.exit(1);
}, 60000);
try {
  const env = parseEnv(process.env);
  await connectDatabase(env.MONGODB_URI);
  await Paper.init();
  const admin = await Admin.findOne({ role: "super_admin", active: true })
    .sort({ createdAt: 1 })
    .select("_id")
    .lean();
  if (!admin) throw new Error("Active super administrator required");
  const report = await mongoose.connection.transaction(async (session) => {
    const exams = await Examination.find({
      status: mongoose.trusted({ $ne: "archived" }),
    })
      .sort({ createdAt: 1, _id: 1 })
      .session(session)
      .lean();
    const before = await Paper.find({}).session(session).lean();
    const service = contentService({ transaction: (work) => work(session) });
    const rows = [];
    for (const exam of exams) {
      const categories = await PaperCategory.find({
        examinations: exam._id,
        status: mongoose.trusted({ $ne: "archived" }),
      })
        .sort({ displayOrder: 1, _id: 1 })
        .session(session)
        .lean();
      for (const category of categories) {
        let created = 0;
        let existing = 0;
        for (const number of [1, 2]) {
          const data = samplePaperDraft(exam, category, number);
          const present = await Paper.exists({
            category: category._id,
            slug: data.slug,
          }).session(session);
          if (present) {
            existing++;
            continue;
          }
          if (!dryRun) await service.create("papers", data, String(admin._id));
          created++;
        }
        rows.push({
          examType: exam.title.en,
          category: category.title.en,
          [dryRun ? "wouldCreate" : "created"]: created,
          existing,
        });
      }
    }
    const after = await Paper.find({}).session(session).lean();
    const saved = new Map(after.map((paper) => [String(paper._id), paper]));
    for (const paper of before)
      if (
        JSON.stringify(saved.get(String(paper._id))) !== JSON.stringify(paper)
      )
        throw new Error("Existing paper preservation failed");
    return {
      dryRun,
      examTypes: exams.length,
      combinations: rows.length,
      beforeCount: before.length,
      afterCount: after.length,
      existingPapersPreserved: true,
      rows,
    };
  });
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(
    JSON.stringify({
      error: "Sample draft setup failed",
      type: error.name,
      code: error.code,
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  await mongoose.disconnect();
}
