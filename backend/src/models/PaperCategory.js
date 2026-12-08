import mongoose from "mongoose";
import { localized, localizedImages } from "./Examination.js";
const schema = new mongoose.Schema(
  {
    examination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Examination",
      default: null,
      index: true,
    },
    examinations: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Examination" }],
      default: undefined,
    },
    title: localized,
    description: localized,
    slug: { type: String, required: true },
    coverImage: { type: String, default: "" },
    coverImages: { type: localizedImages, default: undefined },
    icon: { type: String, default: "book" },
    displayOrder: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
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
schema.index({ examination: 1, slug: 1 }, { unique: true });
schema.index({ examinations: 1, status: 1 });
export const PaperCategory = mongoose.model("PaperCategory", schema);
