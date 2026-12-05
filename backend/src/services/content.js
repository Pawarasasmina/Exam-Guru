import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";
import mongoose from "mongoose";
import { HttpError } from "../utils/errors.js";
import {
  categoryInput,
  examinationInput,
  listInput,
  objectId,
  paperInput,
} from "../validators/content.js";
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function contentService({
  exams = Examination,
  categories = PaperCategory,
  papers = Paper,
  transaction = (work) => mongoose.connection.transaction(work),
} = {}) {
  const modelFor = (kind) =>
    ({ examinations: exams, categories, papers })[kind];
  const inputFor = (kind) =>
    ({
      examinations: examinationInput,
      categories: categoryInput,
      papers: paperInput,
    })[kind];
  async function verifyPaperParents(data, session) {
    if (session) {
      const exam = await exams.findOneAndUpdate(
        { _id: data.examination },
        { $inc: { categoryAssignmentRevision: 1 } },
        { session },
      );
      if (!exam) throw new HttpError(400, "Parent examination does not exist");
    } else await verifyParent(data.examination, false);
    const query = session
      ? categories.findOneAndUpdate(
          { _id: data.category },
          { $inc: { __v: 1 } },
          { new: true, session },
        )
      : categories.findById(data.category);
    const category = await query;
    if (
      !category ||
      !(category.examinations
        ? category.examinations.some((id) => String(id) === data.examination)
        : String(category.examination) === data.examination)
    )
      throw new HttpError(
        400,
        "Select a paper category belonging to the selected exam type",
      );
  }
  async function verifyParent(id, publishing) {
    const parent = await exams.findById(id);
    if (!parent) throw new HttpError(400, "Parent examination does not exist");
    if (publishing && parent.status !== "published")
      throw new HttpError(400, "Publish the parent examination first");
  }
  return {
    async deleteCategory(id) {
      objectId.parse(id);
      return transaction(async (session) => {
        const category = await categories.findOneAndDelete(
          { _id: id },
          { session },
        );
        if (!category) throw new HttpError(404, "Category not found");
        const used = await papers.exists({ category: id }).session(session);
        if (used)
          throw new HttpError(
            409,
            "This category contains examination papers and cannot be deleted. Archive it instead.",
          );
        const parents =
          category.examinations ||
          (category.examination ? [category.examination] : []);
        if (parents.length)
          await exams.updateMany(
            { _id: mongoose.trusted({ $in: parents }) },
            { $inc: { categoryAssignmentRevision: 1 } },
            { session },
          );
      });
    },
    async list(kind, query, isPublic = false) {
      const { page, limit, search, status, examination, category } =
        listInput.parse(query);
      const filter = {};
      if (isPublic) filter.status = "published";
      else if (status) filter.status = status;
      if (search)
        filter.$or = [
          { "title.en": new RegExp(escapeRegex(search), "i") },
          { "title.si": new RegExp(escapeRegex(search), "i") },
        ];
      if (kind === "categories") {
        if (isPublic) {
          if (!examination) throw new HttpError(400, "Select an examination");
          const parent = await exams.findOne({
            _id: examination,
            status: "published",
          });
          if (!parent) throw new HttpError(404, "Examination not found");
        }
        if (examination) filter.examinations = examination;
      }
      if (kind === "papers") {
        if (isPublic)
          throw new HttpError(404, "Paper discovery is not available yet");
        if (examination) filter.examination = examination;
        if (category) filter.category = category;
      }
      const model = modelFor(kind);
      const projection = isPublic
        ? "-createdBy -updatedBy -__v -categoryAssignmentRevision"
        : kind === "papers"
          ? "-questions -config"
          : "";
      const [items, total] = await Promise.all([
        model
          .find(filter)
          .select(projection)
          .sort({ displayOrder: 1, _id: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        model.countDocuments(filter),
      ]);
      return { items, total, page, pages: Math.ceil(total / limit) };
    },
    async getPublicExamination(slug) {
      const exam = await exams
        .findOne({ slug, status: "published" })
        .select("-createdBy -updatedBy -__v")
        .lean();
      if (!exam) throw new HttpError(404, "Examination not found");
      return exam;
    },
    async create(kind, body, adminId) {
      const data = inputFor(kind).parse(body);
      if (kind === "categories" && data.examination)
        await verifyParent(data.examination, data.status === "published");
      if (kind === "papers")
        return transaction(async (session) => {
          await verifyPaperParents(data, session);
          const [paper] = await papers.create(
            [{ ...data, createdBy: adminId, updatedBy: adminId }],
            { session },
          );
          return paper;
        });
      return modelFor(kind).create({
        ...data,
        ...(kind === "categories"
          ? { examinations: data.examination ? [data.examination] : [] }
          : {}),
        createdBy: adminId,
        updatedBy: adminId,
      });
    },
    async update(kind, id, body, adminId) {
      objectId.parse(id);
      const data = inputFor(kind).parse(body);
      const document = await modelFor(kind).findById(id);
      if (!document) throw new HttpError(404, "Content not found");
      if (kind === "categories" && data.examination) {
        if (String(document.examination) !== data.examination)
          throw new HttpError(
            409,
            "A category cannot be moved to a different examination",
          );
        await verifyParent(data.examination, data.status === "published");
      }
      if (kind === "papers") {
        if (
          String(document.examination) !== data.examination ||
          String(document.category) !== data.category
        )
          throw new HttpError(
            409,
            "A paper cannot be moved to another exam type or category",
          );
        await verifyPaperParents(data);
      }
      Object.assign(document, data, { updatedBy: adminId });
      return document.save();
    },
  };
}
