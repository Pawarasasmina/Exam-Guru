import "dotenv/config";
import mongoose from "mongoose";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { Attempt } from "../models/Attempt.js";
import { BankQuestion } from "../models/Resources.js";
import { Admin } from "../models/Admin.js";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import {
  configInput,
  questionInput,
  publicationIssues,
} from "../validators/examination.js";
import {
  publishPaper,
  publicPaper,
  paperSummary,
} from "../services/paper-builder.js";

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    autoIndex: false,
    autoCreate: false,
  });
  await setup();
} catch (error) {
  console.error("SLAS setup failed", error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

async function setup() {
  const apply = process.argv.includes("--apply");
  const exam = await Examination.findOne({
    slug: "slas-examination",
    status: "published",
  }).lean();
  assert(exam, "Published SLAS examination required");
  const category = await PaperCategory.findOne({
    slug: "model-papers",
    examinations: exam._id,
    status: "published",
  }).lean();
  assert(category, "Assigned published model category required");
  const admin = await Admin.findOne({
    role: "super_admin",
    active: true,
  }).lean();
  assert(admin);
  const bank = await BankQuestion.find({
    importKey: /^slas-iq-2026:/,
    status: "draft",
  }).lean();
  assert.equal(bank.length, 200);
  const plans = [];
  for (const language of ["si", "en"]) {
    const seen = new Set();
    for (const number of [1, 2]) {
      const selected = bank
        .filter(
          (entry) =>
            entry.language === language &&
            entry.source.original.modelPaper === number,
        )
        .sort(
          (a, b) =>
            a.source.original.paperQuestionNumber -
            b.source.original.paperQuestionNumber,
        );
      assert.equal(selected.length, 50);
      selected.forEach((entry, index) => {
        assert.equal(entry.source.original.paperQuestionNumber, index + 1);
        assert(!seen.has(entry.question.id));
        seen.add(entry.question.id);
      });
      const questions = selected.map((entry) =>
        questionInput.parse(entry.question),
      );
      const config = configInput.parse({
        passPercentage: 40,
        negativeMarking: false,
        showResults: true,
        allowReview: true,
        showCorrectAnswers: true,
        instructions: {
          en: "Answer all 50 questions within 90 minutes. Each question carries 2 marks; no negative marking. Answers and reasoning are available after submission or timeout.",
          si: "මිනිත්තු 90 තුළ ප්‍රශ්න 50ට පිළිතුරු සපයන්න. එක් ප්‍රශ්නයකට ලකුණු 2කි. වැරදි පිළිතුරු සඳහා ලකුණු අඩු නොකෙරේ. අවසන් කළ පසු නිවැරදි පිළිතුරු සහ පැහැදිලි කිරීම් බැලිය හැක.",
        },
      });
      assert.deepEqual(publicationIssues(questions, config), []);
      assert.equal(
        questions.reduce((sum, q) => sum + q.marks, 0),
        100,
      );
      plans.push({
        examination: exam._id,
        category: category._id,
        language,
        slug: `slas-iq-2026-model-${number}-${language}`,
        title: {
          en: `SLAS Intelligence Model Paper ${number} — ${language === "si" ? "Sinhala" : "English"}`,
          si: `SLAS බුද්ධි පරීක්ෂණ ආදර්ශ ප්‍රශ්න පත්‍රය ${number} — ${language === "si" ? "සිංහල" : "ඉංග්‍රීසි"}`,
        },
        description: {
          en: "Original model questions for practice; not an official past paper. 50 questions, 100 marks, 90 minutes.",
          si: "පුහුණුව සඳහා සකස් කළ ආදර්ශ ප්‍රශ්න පත්‍රයකි. නිල පසුගිය විභාග ප්‍රශ්න පත්‍රයක් නොවේ. ප්‍රශ්න 50යි, ලකුණු 100යි, කාලය මිනිත්තු 90යි.",
        },
        questions,
        config,
        durationMinutes: 90,
        year: 2026,
        displayOrder: number,
        createdBy: admin._id,
        updatedBy: admin._id,
      });
    }
    assert.equal(seen.size, 100);
  }
  const oldDrafts = await Paper.find({
    status: "draft",
    slug: { $nin: plans.map((p) => p.slug) },
  }).lean();
  const oldIds = oldDrafts.map((p) => p._id);
  assert(
    oldDrafts.every((p) => / · Sample Draft 0[12]$/.test(p.title.en)),
    "Unexpected authored draft found; do not rerun this sample replacement against new content",
  );
  assert.equal(
    await PaperVersion.countDocuments({ paper: { $in: oldIds } }),
    0,
  );
  assert.equal(await Attempt.countDocuments({ paper: { $in: oldIds } }), 0);
  assert(oldDrafts.every((p) => !p.publishedVersion && !p.publicationNumber));
  console.log(
    JSON.stringify({
      apply,
      plannedPapers: plans.length,
      questionsPerPaper: 50,
      removableDrafts: oldDrafts.length,
      bankPreserved: bank.length,
    }),
  );
  if (!apply) return;
  await mkdir("../backups", { recursive: true });
  await writeFile(
    `../backups/papers-before-slas-${Date.now()}.json`,
    JSON.stringify(oldDrafts, null, 2),
    { flag: "wx" },
  );
  await mongoose.connection.transaction(async (session) => {
    assert(
      await Examination.findOneAndUpdate(
        { _id: exam._id, status: "published" },
        { $inc: { categoryAssignmentRevision: 1 } },
        { session },
      ),
    );
    assert(
      await PaperCategory.findOneAndUpdate(
        { _id: category._id, examinations: exam._id, status: "published" },
        { $inc: { __v: 1 } },
        { session },
      ),
    );
    for (const plan of plans) {
      const existing = await Paper.findOne({
        examination: exam._id,
        category: category._id,
        slug: plan.slug,
      }).session(session);
      if (!existing) await Paper.create([plan], { session });
    }
  });
  for (const plan of plans) {
    const paper = await Paper.findOne({
      examination: exam._id,
      category: category._id,
      slug: plan.slug,
    }).lean();
    if (!paper.publishedVersion)
      await publishPaper(String(paper._id), paper.draftRevision, admin._id);
    const published = await publicPaper(String(paper._id));
    assert.equal(published.version.questionCount, 50);
    assert.equal(published.version.maximumMarks, 100);
    assert.equal(published.version.snapshot.language, plan.language);
    assert.deepEqual(published.version.snapshot.questions, plan.questions);
    const summary = paperSummary(published.paper, published.version);
    assert(!Object.hasOwn(summary, "questions"));
    console.log(
      JSON.stringify({
        published: String(paper._id),
        language: plan.language,
        title: plan.title.en,
        questions: summary.questionCount,
        marks: summary.maximumMarks,
      }),
    );
  }
  const deleted = await mongoose.connection.transaction(async (session) => {
    assert.equal(
      await PaperVersion.countDocuments({ paper: { $in: oldIds } }).session(
        session,
      ),
      0,
    );
    assert.equal(
      await Attempt.countDocuments({ paper: { $in: oldIds } }).session(session),
      0,
    );
    const result = await Paper.deleteMany(
      { _id: { $in: oldIds }, status: "draft", publishedVersion: null },
      { session },
    );
    assert.equal(result.deletedCount, oldIds.length);
    return result.deletedCount;
  });
  assert.equal(
    await BankQuestion.countDocuments({ importKey: /^slas-iq-2026:/ }),
    200,
  );
  console.log(
    JSON.stringify({
      deletedDrafts: deleted,
      remainingPapers: await Paper.countDocuments(),
      bankQuestions: 200,
    }),
  );
}
