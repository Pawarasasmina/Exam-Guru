import mongoose from "mongoose";
import { z } from "zod";
import { Examination } from "../models/Examination.js";
import { PaperCategory } from "../models/PaperCategory.js";
import { Paper } from "../models/Paper.js";
import { objectId } from "../validators/content.js";
import { HttpError } from "../utils/errors.js";
export const assignmentInput = z
  .object({
    categoryIds: z
      .array(objectId)
      .max(2000)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Remove duplicate category IDs",
      ),
    revision: z.number().int().min(0),
  })
  .strict();
export function categoryAssignmentService({
  exams = Examination,
  categories = PaperCategory,
  papers = Paper,
  transaction = (work) => mongoose.connection.transaction(work),
} = {}) {
  return {
    async get(id) {
      objectId.parse(id);
      const examination = await exams
        .findById(id)
        .select("title categoryAssignmentRevision")
        .lean();
      if (!examination) throw new HttpError(404, "Exam type not found");
      const items = await categories
        .find({ examinations: id })
        .select("_id")
        .lean();
      return {
        categoryIds: items.map((item) => String(item._id)),
        revision: examination.categoryAssignmentRevision || 0,
      };
    },
    async save(id, body, adminId) {
      objectId.parse(id);
      const { categoryIds, revision } = assignmentInput.parse(body);
      return transaction(async (session) => {
        const exam = await exams.findOneAndUpdate(
          { _id: id, categoryAssignmentRevision: revision },
          {
            $inc: { categoryAssignmentRevision: 1 },
            $set: { updatedBy: adminId },
          },
          { new: true, session },
        );
        if (!exam)
          throw new HttpError(
            409,
            "Exam type changed. Reload its assignments before saving.",
          );
        const found = await categories
          .find({ _id: mongoose.trusted({ $in: categoryIds }) })
          .session(session)
          .select("_id")
          .lean();
        if (found.length !== categoryIds.length)
          throw new HttpError(
            400,
            "One or more paper categories no longer exist",
          );
        const used = await papers.distinct(
          "category",
          { examination: id },
          { session },
        );
        if (used.some((category) => !categoryIds.includes(String(category))))
          throw new HttpError(
            409,
            "A category with existing papers must stay assigned. Your papers have been preserved.",
          );
        await categories.updateMany(
          { examinations: id, _id: mongoose.trusted({ $nin: categoryIds }) },
          { $pull: { examinations: id } },
          { session },
        );
        await categories.updateMany(
          { _id: mongoose.trusted({ $in: categoryIds }) },
          { $addToSet: { examinations: id } },
          { session },
        );
        return { categoryIds, revision: revision + 1 };
      });
    },
  };
}
