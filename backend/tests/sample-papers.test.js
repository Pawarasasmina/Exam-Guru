import { describe, it, expect } from "vitest";
import { samplePaperDraft } from "../src/services/sample-papers.js";
const exam = {
  _id: "507f1f77bcf86cd799439011",
  title: { en: "Banking Exams", si: "බැංකු විභාග" },
};
const category = {
  _id: "607f1f77bcf86cd799439011",
  title: { en: "Past Papers", si: "" },
};
describe("sample draft planning", () => {
  it("matches existing IDs and labels samples honestly even in a past-paper category", () => {
    const paper = samplePaperDraft(exam, category, 1);
    expect(paper.examination).toBe(exam._id);
    expect(paper.category).toBe(category._id);
    expect(paper.status).toBe("draft");
    expect(paper.description.en).toContain("not an official past paper");
    expect(paper.description.en).toContain("Questions have not been added");
  });
  it("uses stable unique slugs across shared categories and repeat runs", () => {
    expect(samplePaperDraft(exam, category, 1).slug).toBe(
      samplePaperDraft(exam, category, 1).slug,
    );
    expect(samplePaperDraft(exam, category, 1).slug).not.toBe(
      samplePaperDraft({ ...exam, _id: category._id }, category, 1).slug,
    );
    expect(samplePaperDraft(exam, category, 1).slug).not.toBe(
      samplePaperDraft(exam, category, 2).slug,
    );
  });
  it("provides English and Sinhala variants within title length limits", () => {
    expect(samplePaperDraft(exam, category, 1).language).toBe("en");
    expect(samplePaperDraft(exam, category, 2).language).toBe("si");
    expect(
      samplePaperDraft(
        { ...exam, title: { en: "A".repeat(180), si: "" } },
        { ...category, title: { en: "B".repeat(180), si: "" } },
        1,
      ).title.en.length,
    ).toBeLessThanOrEqual(180);
  });
});
