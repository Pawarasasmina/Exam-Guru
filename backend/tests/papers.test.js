import { describe, it, expect, vi } from "vitest";
import { paperInput } from "../src/validators/content.js";
import { contentService } from "../src/services/content.js";
const examination = "507f1f77bcf86cd799439011";
const category = "607f1f77bcf86cd799439011";
const draft = {
  examination,
  category,
  title: { en: "Banking aptitude paper 01", si: "" },
  description: { en: "Original model paper", si: "" },
  slug: "banking-aptitude-01",
  durationMinutes: 60,
};
describe("paper draft hierarchy", () => {
  it("accepts a bounded draft and does not permit publication without a question builder", () => {
    expect(paperInput.parse(draft).status).toBe("draft");
    expect(() => paperInput.parse({ ...draft, status: "published" })).toThrow();
    expect(() => paperInput.parse({ ...draft, durationMinutes: 0 })).toThrow();
    expect(() =>
      paperInput.parse({ ...draft, durationMinutes: 1500 }),
    ).toThrow();
  });
  it("saves a paper beneath a matching exam type and category with ownership attribution", async () => {
    const papers = { create: vi.fn(async (data) => data) };
    const service = contentService({
      exams: { findById: async () => ({ status: "draft" }) },
      categories: { findById: async () => ({ examination }) },
      papers,
    });
    const saved = await service.create("papers", draft, examination);
    expect(saved.category).toBe(category);
    expect(saved.createdBy).toBe(examination);
    expect(papers.create).toHaveBeenCalledOnce();
  });
  it("rejects a category belonging to another examination", async () => {
    const papers = { create: vi.fn() };
    const service = contentService({
      exams: { findById: async () => ({}) },
      categories: { findById: async () => ({ examination: category }) },
      papers,
    });
    await expect(
      service.create("papers", draft, examination),
    ).rejects.toMatchObject({ status: 400 });
    expect(papers.create).not.toHaveBeenCalled();
  });
  it("rejects missing categories", async () => {
    const service = contentService({
      exams: { findById: async () => ({}) },
      categories: { findById: async () => null },
    });
    await expect(
      service.create("papers", draft, examination),
    ).rejects.toMatchObject({ status: 400 });
  });
  it("prevents moving an existing paper across parents", async () => {
    const service = contentService({
      papers: {
        findById: async () => ({ examination, category: examination }),
      },
    });
    await expect(
      service.update("papers", category, draft, examination),
    ).rejects.toMatchObject({ status: 409 });
  });
});
