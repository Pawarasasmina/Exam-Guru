import mongoose from "mongoose";
import { migrateCategoryAssignments } from "../services/category-migration.js";
export async function connectDatabase(uri) {
  mongoose.set("sanitizeFilter", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await migrateCategoryAssignments();
  await mongoose.connection
    .collection("examinations")
    .updateMany(
      { categoryAssignmentRevision: { $exists: false } },
      { $set: { categoryAssignmentRevision: 0 } },
    );
}
