import mongoose from "mongoose";
import { localized } from "./Examination.js";
const schema = new mongoose.Schema(
  {
    examination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Examination",
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaperCategory",
      required: true,
    },
    title: localized,
    description: localized,
    slug: { type: String, required: true },
    questions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    config: { type: mongoose.Schema.Types.Mixed, default: {} },
    draftRevision: { type: Number, default: 0 },
    publicationNumber: { type: Number, default: 0 },
    publishedVersion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaperVersion",
      default: null,
    },
    coverImage: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    language: { type: String, enum: ["en", "si"], default: "en" },
    durationMinutes: { type: Number, required: true, min: 1, max: 1440 },
    year: { type: Number, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index(
  { examination: 1, category: 1, slug: 1 },
  { unique: true, name: "paper_exam_category_slug" },
);
schema.index({ examination: 1, status: 1, displayOrder: 1 });
export const Paper = mongoose.model("Paper", schema);
