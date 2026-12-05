import { z } from "zod";
export const stableId = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/)
  .refine(
    (value) => !["__proto__", "constructor", "prototype"].includes(value),
    "Choose a non-reserved identifier",
  );
const image = z
  .union([
    z.literal(""),
    z.url().refine((value) => value.startsWith("https://")),
  ])
  .default("");
export const questionInput = z
  .object({
    id: stableId,
    type: z.enum(["single_mcq", "multiple_mcq", "short_answer", "numerical"]),
    text: z.string().max(12000).default(""),
    imageUrl: image,
    marks: z
      .number()
      .positive()
      .max(1000)
      .refine(
        (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7,
        "Use at most two decimal places",
      ),
    negativeMarks: z
      .number()
      .min(0)
      .max(1000)
      .refine(
        (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7,
        "Use at most two decimal places",
      )
      .default(0),
    options: z
      .array(
        z
          .object({
            id: stableId,
            text: z.string().max(2000).default(""),
            imageUrl: image,
          })
          .strict(),
      )
      .max(20)
      .default([]),
    correctOptionIds: z.array(stableId).max(20).default([]),
    acceptedAnswers: z.array(z.string().max(2000)).max(100).default([]),
    acceptedValue: z.number().finite().nullable().default(null),
    tolerance: z.number().min(0).max(1000000).default(0),
    caseSensitive: z.boolean().default(false),
    maxLength: z.number().int().min(1).max(2000).default(500),
    explanation: z.string().max(12000).default(""),
  })
  .strict();
export const configInput = z
  .object({
    mode: z.enum(["mixed", "mcq", "short_answer"]).default("mixed"),
    allowBack: z.boolean().default(true),
    allowSkip: z.boolean().default(true),
    allowJump: z.boolean().default(true),
    allowFlag: z.boolean().default(true),
    randomizeQuestions: z.boolean().default(false),
    randomizeOptions: z.boolean().default(false),
    negativeMarking: z.boolean().default(false),
    passPercentage: z.number().min(0).max(100).nullable().default(null),
    showResults: z.boolean().default(true),
    allowReview: z.boolean().default(true),
    showCorrectAnswers: z.boolean().default(true),
    leaderboard: z.boolean().default(true),
    maxAttempts: z.number().int().min(1).max(1000).nullable().default(null),
    cooldownMinutes: z.number().int().min(0).max(525600).default(0),
    instructions: z
      .object({
        en: z.string().max(10000).default(""),
        si: z.string().max(10000).default(""),
      })
      .default({ en: "", si: "" }),
  })
  .strict()
  .refine((value) => value.allowBack || !value.allowJump, {
    message: "Direct jumping requires backward navigation",
    path: ["allowJump"],
  });
export const builderInput = z
  .object({
    revision: z.number().int().min(0),
    config: configInput,
    questions: z.array(questionInput).max(500),
  })
  .strict();
export const nicknameInput = z
  .string()
  .normalize("NFC")
  .trim()
  .min(2)
  .max(50)
  .refine(
    (value) => !/[<>\p{Cc}\p{Cf}]/u.test(value.replace(/[\u200C\u200D]/g, "")),
    "Use a name without markup or control characters",
  );
export function publicationIssues(questions, config) {
  const issues = [];
  if (!questions.length) issues.push("Add at least one question");
  if (new Set(questions.map((q) => q.id)).size !== questions.length)
    issues.push("Question IDs must be unique");
  questions.forEach((q, index) => {
    const prefix = `Question ${index + 1}: `;
    if (!q.text.trim() && !q.imageUrl)
      issues.push(prefix + "add question text or an image");
    const mcq = q.type.endsWith("mcq");
    if (
      (config.mode === "mcq" && !mcq) ||
      (config.mode === "short_answer" && mcq)
    )
      issues.push(prefix + "does not match the paper question mode");
    if (mcq) {
      if (
        q.options.length < 2 ||
        q.options.some((o) => !o.text.trim() && !o.imageUrl)
      )
        issues.push(prefix + "add at least two complete options");
      if (new Set(q.options.map((o) => o.id)).size !== q.options.length)
        issues.push(prefix + "option IDs must be unique");
      if (
        !q.correctOptionIds.length ||
        (q.type === "single_mcq" && q.correctOptionIds.length !== 1) ||
        new Set(q.correctOptionIds).size !== q.correctOptionIds.length ||
        q.correctOptionIds.some((id) => !q.options.some((o) => o.id === id))
      )
        issues.push(prefix + "choose valid correct options");
    } else if (
      q.type === "short_answer" &&
      !q.acceptedAnswers.some((value) => value.trim())
    )
      issues.push(prefix + "add an accepted answer");
    else if (q.type === "numerical" && q.acceptedValue === null)
      issues.push(prefix + "add the correct numerical value");
  });
  return issues;
}
