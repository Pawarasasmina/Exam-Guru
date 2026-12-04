import mongoose from "mongoose";
import { parseEnv } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import { Examination } from "../models/Examination.js";
import { categoryAssignmentService } from "../services/category-assignments.js";
const deadline = setTimeout(() => {
  console.error("Database verification timed out");
  process.exit(1);
}, 30000);
try {
  const env = parseEnv(process.env);
  await connectDatabase(env.MONGODB_URI);
  const first = await Examination.findOne()
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  if (!first) throw new Error("No examination to verify");
  const service = categoryAssignmentService();
  const before = await service.get(String(first._id));
  const rollback = new Error("Intentional verification rollback");
  let verified = false;
  const testService = categoryAssignmentService({
    transaction: (work) =>
      mongoose.connection.transaction(async (session) => {
        const result = await work(session);
        if (result.revision !== before.revision + 1)
          throw new Error("Unexpected revision");
        verified = true;
        throw rollback;
      }),
  });
  try {
    await testService.save(
      String(first._id),
      before,
      String(first.updatedBy || first.createdBy),
    );
  } catch (error) {
    if (error !== rollback) throw error;
  }
  const after = await service.get(String(first._id));
  if (!verified || JSON.stringify(before) !== JSON.stringify(after))
    throw new Error("Rollback preservation failed");
  console.log(
    JSON.stringify({
      transactionVerified: true,
      rollbackVerified: true,
      assignmentsUnchanged: true,
      assignedCategories: after.categoryIds.length,
    }),
  );
} catch (error) {
  console.error(
    JSON.stringify({
      error: "Category assignment verification failed",
      type: error.name,
      code: error.code,
    }),
  );
  process.exitCode = 1;
} finally {
  clearTimeout(deadline);
  await mongoose.disconnect();
}
