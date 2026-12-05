import { z } from "zod";
const option = z
  .object({
    id: z.string().min(1).max(80),
    text: z.string().max(2000).default(""),
    imageUrl: z.string().default(""),
  })
  .strict();
const imported = z
  .object({
    id: z.string().min(1).max(80).optional(),
    type: z.enum(["single_mcq", "multiple_mcq", "short_answer", "numerical"]),
    text: z.string().max(12000).default(""),
    imageUrl: z.string().default(""),
    marks: z.number().positive().max(1000).default(1),
    negativeMarks: z.number().min(0).max(1000).default(0),
    options: z.array(option).max(20).default([]),
    correctOptionIds: z.array(z.string()).max(20).default([]),
    acceptedAnswers: z.array(z.string().max(2000)).max(100).default([]),
    acceptedValue: z.number().nullable().default(null),
    tolerance: z.number().min(0).default(0),
    maxLength: z.number().int().min(1).max(2000).default(500),
    caseSensitive: z.boolean().default(false),
    explanation: z.string().max(12000).default(""),
  })
  .strict();
export function parseQuestionImport(value) {
  const questions = z
    .array(imported)
    .max(500)
    .parse(Array.isArray(value) ? value : value?.questions);
  const ids = questions.filter((q) => q.id).map((q) => q.id);
  if (new Set(ids).size !== ids.length)
    throw new Error("Imported question IDs must be unique");
  return questions.map((q) => ({ ...q, id: q.id || crypto.randomUUID() }));
}
