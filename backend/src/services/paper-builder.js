import mongoose from "mongoose";
import { Paper } from "../models/Paper.js";
import { PaperVersion } from "../models/PaperVersion.js";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import {
  builderInput,
  configInput,
  questionInput,
  publicationIssues,
} from "../validators/examination.js";
import { objectId } from "../validators/content.js";
import { HttpError } from "../utils/errors.js";
export async function getBuilder(id) {
  objectId.parse(id);
  const paper = await Paper.findById(id).lean();
  if (!paper) throw new HttpError(404, "Paper not found");
  return {
    paper,
    config: configInput.parse(paper.config || {}),
    questions: paper.questions || [],
    revision: paper.draftRevision || 0,
  };
}
export async function saveBuilder(id, body, admin) {
  objectId.parse(id);
  const data = builderInput.parse(body);
  const paper = await Paper.findOneAndUpdate(
    { _id: id, draftRevision: data.revision },
    {
      $set: {
        config: data.config,
        questions: data.questions,
        updatedBy: admin,
      },
      $inc: { draftRevision: 1 },
    },
    { new: true, runValidators: true },
  );
  if (!paper)
    throw new HttpError(409, "This draft changed. Reload it before saving.");
  return { revision: paper.draftRevision };
}
export async function publishPaper(id, expectedRevision, admin) {
  objectId.parse(id);
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0)
    throw new HttpError(400, "A valid draft revision is required");
  return mongoose.connection.transaction(async (session) => {
    const paper = await Paper.findOneAndUpdate(
      { _id: id, draftRevision: expectedRevision },
      { $inc: { draftRevision: 1, publicationNumber: 1 } },
      { new: true, session },
    );
    if (!paper)
      throw new HttpError(
        409,
        "This draft changed. Save or reload it before publishing.",
      );
    const exam = await Examination.findOneAndUpdate(
      { _id: paper.examination, status: "published" },
      { $inc: { categoryAssignmentRevision: 1 } },
      { session },
    );
    const category = await PaperCategory.findOneAndUpdate(
      {
        _id: paper.category,
        examinations: paper.examination,
        status: "published",
      },
      { $inc: { __v: 1 } },
      { session },
    );
    if (!exam || !category)
      throw new HttpError(
        400,
        "Publish the exam type and its assigned category before publishing this paper",
      );
    const config = configInput.parse(paper.config || {});
    const questions = (paper.questions || []).map((q) =>
      questionInput.parse(q),
    );
    const issues = publicationIssues(questions, config);
    if (issues.length) throw new HttpError(400, issues.join("; "));
    const snapshot = {
      title: paper.title,
      description: paper.description,
      examinationTitle: exam.title,
      categoryTitle: category.title,
      examination: String(paper.examination),
      category: String(paper.category),
      language: paper.language,
      durationSeconds: paper.durationMinutes * 60,
      coverImage: paper.coverImage,
      config,
      questions,
    };
    const [version] = await PaperVersion.create(
      [
        {
          paper: paper._id,
          number: paper.publicationNumber,
          snapshot,
          questionCount: questions.length,
          maximumMarks:
            Math.round(questions.reduce((sum, q) => sum + q.marks, 0) * 100) /
            100,
          publishedBy: admin,
        },
      ],
      { session },
    );
    paper.publishedVersion = version._id;
    paper.status = "published";
    paper.updatedBy = admin;
    await paper.save({ session });
    return {
      version: version._id,
      number: version.number,
      revision: paper.draftRevision,
    };
  });
}
export async function publicPaper(id) {
  objectId.parse(id);
  const paper = await Paper.findOne({ _id: id, status: "published" }).lean();
  if (!paper?.publishedVersion)
    throw new HttpError(404, "Published paper not found");
  const [exam, category, version] = await Promise.all([
    Examination.exists({ _id: paper.examination, status: "published" }),
    PaperCategory.exists({
      _id: paper.category,
      examinations: paper.examination,
      status: "published",
    }),
    PaperVersion.findById(paper.publishedVersion).select("+snapshot").lean(),
  ]);
  if (!exam || !category || !version)
    throw new HttpError(404, "Published paper not found");
  return { paper, version };
}
export function paperSummary(paper, version) {
  const { questions, ...snapshot } = version.snapshot;
  return {
    id: String(paper._id),
    version: String(version._id),
    versionNumber: version.number,
    ...snapshot,
    questionCount: version.questionCount,
    maximumMarks: version.maximumMarks,
    mcqCount: questions.filter((q) => q.type.endsWith("mcq")).length,
    shortAnswerCount: questions.filter((q) => !q.type.endsWith("mcq")).length,
  };
}
