import mongoose from "mongoose";
export const localized = {
  en: { type: String, required: true },
  si: { type: String, default: "" },
};
export const localizedImages = new mongoose.Schema(
  {
    en: { type: String, default: "" },
    si: { type: String, default: "" },
  },
  { _id: false },
);
const schema = new mongoose.Schema(
  {
    categoryAssignmentRevision: { type: Number, default: 0 },
    title: localized,
    slug: { type: String, required: true, unique: true },
    shortDescription: localized,
    description: localized,
    coverImage: { type: String, default: "" },
    coverImages: { type: localizedImages, default: undefined },
    languages: { type: [String], enum: ["en", "si"], default: ["en"] },
    featured: { type: Boolean, default: false },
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
schema.index({ status: 1, displayOrder: 1, _id: 1 });
export const Examination = mongoose.model("Examination", schema);
