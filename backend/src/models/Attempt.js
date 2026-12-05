import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GuestSession",
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, default: null },
    paper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paper",
      required: true,
    },
    version: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaperVersion",
      required: true,
    },
    nickname: { type: String, required: true },
    consent: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "finalized"], default: "active" },
    startedAt: Date,
    expiresAt: Date,
    submittedAt: Date,
    finalizedAt: Date,
    lastSavedAt: Date,
    durationSeconds: Number,
    completionDurationSeconds: Number,
    order: [String],
    optionOrder: { type: mongoose.Schema.Types.Mixed, default: {} },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    flags: { type: [String], default: [] },
    visited: { type: [String], default: [] },
    current: { type: Number, default: 0 },
    revision: { type: Number, default: 0 },
    lockVersion: { type: Number, default: 0 },
    result: { type: mongoose.Schema.Types.Mixed, default: null },
    excluded: { type: Boolean, default: false },
    hiddenNickname: { type: Boolean, default: false },
    moderationHistory: [
      {
        admin: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
        at: Date,
        excluded: Boolean,
        hiddenNickname: Boolean,
        reason: String,
      },
    ],
  },
  { timestamps: true },
);
schema.index({ guest: 1, paper: 1, status: 1 });
schema.index({ status: 1, expiresAt: 1 });
schema.index({
  version: 1,
  status: 1,
  consent: 1,
  excluded: 1,
  "result.finalMarks": -1,
  completionDurationSeconds: 1,
  submittedAt: 1,
});
export const Attempt = mongoose.model("Attempt", schema);
const guestSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, unique: true, required: true },
    expiresAt: { type: Date, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { timestamps: true },
);
guestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const GuestSession = mongoose.model("GuestSession", guestSchema);
const gateSchema = new mongoose.Schema({
  guest: { type: mongoose.Schema.Types.ObjectId, required: true },
  paper: { type: mongoose.Schema.Types.ObjectId, required: true },
  activeAttempt: { type: mongoose.Schema.Types.ObjectId, default: null },
  count: { type: Number, default: 0 },
  lastCompletedAt: Date,
  revision: { type: Number, default: 0 },
});
gateSchema.index({ guest: 1, paper: 1 }, { unique: true });
export const AttemptGate = mongoose.model("AttemptGate", gateSchema);
