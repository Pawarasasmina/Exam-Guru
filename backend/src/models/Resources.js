import mongoose from "mongoose";
const questionSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.Mixed, required: true },
    language: { type: String, enum: ["en", "si"], default: "en" },
    tags: [String],
    importKey: { type: String },
    source: { type: mongoose.Schema.Types.Mixed },
    status: { type: String, enum: ["draft", "archived"], default: "draft" },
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
  { timestamps: true },
);
questionSchema.index({ status: 1, language: 1, createdAt: -1 });
questionSchema.index({ importKey: 1 }, { unique: true, sparse: true });
export const BankQuestion = mongoose.model("BankQuestion", questionSchema);
const mediaSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, required: true },
    url: { type: String, required: true },
    bytes: Number,
    width: Number,
    height: Number,
    format: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true },
);
export const MediaAsset = mongoose.model("MediaAsset", mediaSchema);
const auditSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    method: String,
    path: String,
    status: Number,
  },
  { timestamps: true },
);
auditSchema.index({ createdAt: -1 });
export const AuditLog = mongoose.model("AuditLog", auditSchema);
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, default: {} },
    revision: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const PlatformSetting = mongoose.model(
  "PlatformSetting",
  settingsSchema,
);
