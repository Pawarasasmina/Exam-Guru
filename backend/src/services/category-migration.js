import { PaperCategory } from "../models/PaperCategory.js";
// Additive and idempotent: retain IDs, metadata, old parent, and every paper reference.
export async function migrateCategoryAssignments(
  collection = PaperCategory.collection,
) {
  const result = await collection.updateMany(
    { examinations: { $exists: false } },
    [
      {
        $set: {
          examinations: {
            $cond: [
              { $ne: [{ $ifNull: ["$examination", null] }, null] },
              ["$examination"],
              [],
            ],
          },
        },
      },
    ],
  );
  return { converted: result.modifiedCount };
}
