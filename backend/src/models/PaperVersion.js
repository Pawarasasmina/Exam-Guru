import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    paper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paper",
      required: true,
      immutable: true,
    },
    number: { type: Number, required: true, immutable: true },
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      immutable: true,
      select: false,
    },
    questionCount: { type: Number, required: true, immutable: true },
    maximumMarks: { type: Number, required: true, immutable: true },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      immutable: true,
    },
    publishedAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false },
);
schema.index({ paper: 1, number: 1 }, { unique: true });
export const PaperVersion = mongoose.model("PaperVersion", schema);
