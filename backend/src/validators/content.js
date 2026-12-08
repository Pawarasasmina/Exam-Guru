import { z } from "zod";
const text = (max) => z.string().trim().max(max);
const localized = (max) =>
  z.object({ en: text(max).min(1), si: text(max).default("") }).strict();
const slug = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid identifier");
const common = {
  title: localized(180),
  slug,
  description: localized(10000),
  coverImage: z
    .union([
      z.literal(""),
      z
        .url()
        .refine((v) => v.startsWith("https://"), "Image URL must use HTTPS"),
    ])
    .default(""),
  displayOrder: z.number().int().min(0).max(100000).default(0),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
};
export const examinationInput = z
  .object({
    ...common,
    coverImages: z
      .object({ en: common.coverImage, si: common.coverImage })
      .strict()
      .optional(),
    shortDescription: localized(500),
    languages: z
      .array(z.enum(["en", "si"]))
      .min(1)
      .max(2)
      .default(["en"]),
    featured: z.boolean().default(false),
  })
  .strict();
export const categoryInput = z
  .object({
    ...common,
    coverImages: z
      .object({ en: common.coverImage, si: common.coverImage })
      .strict()
      .optional(),
    examination: objectId.optional(),
    icon: text(40).default("book"),
  })
  .strict();
export const paperInput = z
  .object({
    ...common,
    examination: objectId,
    category: objectId,
    status: z.enum(["draft", "archived"]).default("draft"),
    language: z.enum(["en", "si"]).default("en"),
    durationMinutes: z.number().int().min(1).max(1440),
    year: z.number().int().min(1900).max(2200).nullable().default(null),
  })
  .strict();
export const listInput = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: text(120).default(""),
  status: z.enum(["draft", "published", "archived"]).optional(),
  examination: objectId.optional(),
  category: objectId.optional(),
});
