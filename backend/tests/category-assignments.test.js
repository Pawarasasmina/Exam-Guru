import { describe, it, expect, vi } from "vitest";
import {
  categoryAssignmentService,
  assignmentInput,
} from "../src/services/category-assignments.js";
import { contentService } from "../src/services/content.js";
import { categoryInput } from "../src/validators/content.js";
const exam = "507f1f77bcf86cd799439011";
const first = "607f1f77bcf86cd799439011";
const second = "707f1f77bcf86cd799439011";
function setup({ found = [first, second], used = [], changed = false } = {}) {
  const categories = {
    find: vi.fn(() => ({
      session() {
        return this;
      },
      select() {
        return this;
      },
      lean: async () => found.map((_id) => ({ _id })),
    })),
    updateMany: vi.fn(async () => ({})),
  };
  const exams = {
    findOneAndUpdate: vi.fn(async () => (changed ? null : { _id: exam })),
  };
  const service = categoryAssignmentService({
    exams,
    categories,
    papers: { distinct: async () => used },
    transaction: (work) => work("test-session"),
  });
  return { service, categories, exams };
}
describe("shared category library and assignments", () => {
  it("creates a reusable category with no initial exam type", async () => {
    const body = {
      title: { en: "Model Papers", si: "" },
      description: { en: "Original practice", si: "" },
      slug: "model-papers",
    };
    expect(categoryInput.parse(body).examination).toBeUndefined();
    const service = contentService({
      categories: { create: async (data) => data },
    });
    expect(
      (await service.create("categories", body, exam)).examinations,
    ).toEqual([]);
  });
  it("rejects duplicate IDs and an absent assignment revision", () => {
    expect(() =>
      assignmentInput.parse({ categoryIds: [first, first], revision: 0 }),
    ).toThrow();
    expect(() => assignmentInput.parse({ categoryIds: [first] })).toThrow();
  });
  it("atomically assigns shared categories and advances the exam revision", async () => {
    const { service, categories } = setup();
    expect(
      await service.save(
        exam,
        { categoryIds: [first, second], revision: 0 },
        exam,
      ),
    ).toEqual({ categoryIds: [first, second], revision: 1 });
    expect(categories.updateMany).toHaveBeenCalledTimes(2);
    expect(categories.updateMany.mock.calls[1][1]).toEqual({
      $addToSet: { examinations: exam },
    });
  });
  it("blocks removal of categories containing papers before changing assignments", async () => {
    const { service, categories } = setup({ found: [second], used: [first] });
    await expect(
      service.save(exam, { categoryIds: [second], revision: 0 }, exam),
    ).rejects.toMatchObject({ status: 409 });
    expect(categories.updateMany).not.toHaveBeenCalled();
  });
  it("rejects stale concurrent selections", async () => {
    const { service, categories } = setup({ changed: true });
    await expect(
      service.save(exam, { categoryIds: [first], revision: 0 }, exam),
    ).rejects.toMatchObject({ status: 409 });
    expect(categories.find).not.toHaveBeenCalled();
  });
  it("rejects unknown category IDs before changing assignments", async () => {
    const { service, categories } = setup({ found: [first] });
    await expect(
      service.save(exam, { categoryIds: [first, second], revision: 0 }, exam),
    ).rejects.toMatchObject({ status: 400 });
    expect(categories.updateMany).not.toHaveBeenCalled();
  });
});
