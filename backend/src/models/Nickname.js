import mongoose from "mongoose";

const claimSchema = new mongoose.Schema({
  _id: String,
  owners: { type: [mongoose.Schema.Types.ObjectId], required: true },
});
export const NicknameClaim = mongoose.model("NicknameClaim", claimSchema);
const scopeSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  ready: { type: Boolean, default: false },
  revision: { type: Number, default: 0 },
});
export const NicknameScope = mongoose.model("NicknameScope", scopeSchema);
