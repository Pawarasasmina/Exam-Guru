import mongoose from "mongoose";
import { parseEnv } from "../config/env.js";
import { migrateCategoryAssignments } from "../services/category-migration.js";
import { Paper } from "../models/Paper.js";
const deadline = setTimeout(() => {
  console.error(
    "Database connection or conversion timed out. The conversion is safe to rerun.",
  );
  process.exit(1);
}, 30000);
try {
  const env = parseEnv(process.env);
  console.log("Connecting to configured database…");
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 15000,
    timeoutMS: 20000,
  });
  console.log("Checking existing category and paper records…");
  const collection = mongoose.connection.collection("papercategories");
  const before = await collection.find({}).toArray();
  const papersBefore = await mongoose.connection
    .collection("papers")
    .countDocuments();
  const result = await migrateCategoryAssignments(collection);
  await mongoose.connection
    .collection("examinations")
    .updateMany(
      { categoryAssignmentRevision: { $exists: false } },
      { $set: { categoryAssignmentRevision: 0 } },
    );
  const after = await collection.find({}).toArray();
  const byId = new Map(after.map((item) => [String(item._id), item]));
  for (const original of before) {
    const saved = byId.get(String(original._id));
    if (!saved) throw new Error("Preservation check failed");
    for (const key of Object.keys(original))
      if (JSON.stringify(original[key]) !== JSON.stringify(saved[key]))
        throw new Error("Preservation check failed");
    if (
      !Array.isArray(original.examinations) &&
      original.examination &&
      !saved.examinations.some(
        (id) => String(id) === String(original.examination),
      )
    )
      throw new Error("Original assignment missing");
  }
  const repeated = await migrateCategoryAssignments(collection);
  const papersAfter = await mongoose.connection
    .collection("papers")
    .countDocuments();
  const firstExam = await mongoose.connection
    .collection("examinations")
    .find({})
    .sort({ createdAt: 1, _id: 1 })
    .limit(1)
    .next();
  const firstExamCategories = firstExam
    ? await collection.countDocuments({ examinations: firstExam._id })
    : 0;
  if (
    before.length !== after.length ||
    papersBefore !== papersAfter ||
    repeated.converted !== 0
  )
    throw new Error("Preservation check failed");
  console.log(
    JSON.stringify({
      categories: after.length,
      papers: papersAfter,
      firstExamCategories,
      converted: result.converted,
      originalDataPreserved: true,
      repeatRunChanges: repeated.converted,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      error: "Category migration or preservation check failed",
      type: error.name,
      code: error.code,
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  await mongoose.disconnect();
}
