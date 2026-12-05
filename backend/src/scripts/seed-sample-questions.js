import mongoose from "mongoose";
import { parseEnv } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import { Paper } from "../models/Paper.js";
import { Admin } from "../models/Admin.js";
import { saveBuilder } from "../services/paper-builder.js";
import { configInput } from "../validators/examination.js";
import { originalSampleQuestions } from "../services/sample-questions.js";
const deadline = setTimeout(() => {
  console.error("Sample question setup timed out; safe to rerun.");
  process.exit(1);
}, 60000);
try {
  const env = parseEnv(process.env);
  await connectDatabase(env.MONGODB_URI);
  const admin = await Admin.findOne({ active: true, role: "super_admin" })
    .select("_id")
    .lean();
  if (!admin) throw new Error("Active Super Admin required");
  const papers = await Paper.find({
    slug: /^sample-[a-f0-9]{24}-0[12]$/,
    status: "draft",
  }).lean();
  let populated = 0;
  let preserved = 0;
  for (const paper of papers) {
    if (
      paper.questions?.length ||
      paper.slug.slice(7, 31) !== String(paper.examination)
    ) {
      preserved++;
      continue;
    }
    const questions = originalSampleQuestions(
      paper.language,
      Number(paper.slug.at(-1)),
    );
    await saveBuilder(
      String(paper._id),
      {
        revision: paper.draftRevision || 0,
        config: configInput.parse(paper.config || {}),
        questions,
      },
      admin._id,
    );
    if (
      paper.description.en.startsWith("Sample paper draft ") &&
      paper.description.en.includes("Questions have not been added")
    )
      await Paper.updateOne(
        { _id: paper._id, draftRevision: (paper.draftRevision || 0) + 1 },
        {
          $set: {
            description: {
              en: "Original sample practice questions for demonstrating the examination workflow. This is not an official past paper. Review the draft and publish it when ready.",
              si: "මෙය පුහුණුව සඳහා නිර්මාණය කළ ආදර්ශ ප්‍රශ්න පත්‍රයකි. නිල පසුගිය ප්‍රශ්න පත්‍රයක් නොවේ. පරීක්ෂා කර සූදානම් වූ විට ප්‍රකාශ කරන්න.",
            },
          },
        },
      );
    populated++;
  }
  console.log(
    JSON.stringify({
      populated,
      preserved,
      questionsPerPaper: 5,
      published: 0,
      existingAuthoredContentPreserved: true,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      error: "Sample question setup failed",
      type: error.name,
      code: error.code,
      reason:
        error.message === "Active Super Admin required"
          ? error.message
          : undefined,
      location: error.stack
        ?.split("\n")
        .filter((line) => /^\s+at /.test(line))
        .slice(0, 2),
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  await mongoose.disconnect();
}
