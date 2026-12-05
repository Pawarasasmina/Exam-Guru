import mongoose from "mongoose";
import { migrateCategoryAssignments } from "../services/category-migration.js";
import { Paper } from "../models/Paper.js";
export async function connectDatabase(uri) {
  mongoose.set("sanitizeFilter", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await migrateCategoryAssignments();
  await initializePaperDrafts();
  await mongoose.connection
    .collection("examinations")
    .updateMany(
      { categoryAssignmentRevision: { $exists: false } },
      { $set: { categoryAssignmentRevision: 0 } },
    );
}
export async function initializePaperDrafts() {
  await Paper.collection.createIndex(
    { examination: 1, category: 1, slug: 1 },
    { unique: true, name: "paper_exam_category_slug" },
  );
  const indexes = await Paper.collection.indexes();
  if (
    indexes.some(
      (index) =>
        index.name === "category_1_slug_1" &&
        index.unique &&
        Object.keys(index.key).length === 2 &&
        index.key.category === 1 &&
        index.key.slug === 1,
    )
  )
    await Paper.collection.dropIndex("category_1_slug_1");
  return Paper.collection.updateMany(
    { draftRevision: { $exists: false } },
    { $set: { draftRevision: 0 } },
  );
}
