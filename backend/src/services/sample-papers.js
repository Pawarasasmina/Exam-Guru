import { paperInput } from "../validators/content.js";
export function samplePaperDraft(exam, category, number) {
  const suffix = String(number).padStart(2, "0");
  return paperInput.parse({
    examination: String(exam._id),
    category: String(category._id),
    slug: `sample-${exam._id}-${suffix}`,
    title: {
      en: `${exam.title.en.slice(0, 65)} · ${category.title.en.slice(0, 65)} · Sample Draft ${suffix}`,
      si: `${(exam.title.si || exam.title.en).slice(0, 60)} · ${(category.title.si || category.title.en).slice(0, 60)} · ආදර්ශ කෙටුම්පත ${suffix}`,
    },
    description: {
      en: `Sample paper draft ${suffix} for ${exam.title.en}, under ${category.title.en}. Original demonstration metadata, not an official past paper. Questions have not been added; this draft cannot be taken as an examination yet.`,
      si: "මෙය ආදර්ශ ප්‍රශ්න පත්‍ර කෙටුම්පතකි. නිල පසුගිය ප්‍රශ්න පත්‍රයක් නොවේ. තවමත් ප්‍රශ්න එක් කර නොමැත.",
    },
    language: number === 1 ? "en" : "si",
    durationMinutes: number === 1 ? 30 : 45,
    year: null,
    status: "draft",
    displayOrder: number,
  });
}
