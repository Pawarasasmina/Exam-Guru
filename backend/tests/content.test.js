import { describe, it, expect, vi } from "vitest";
import { contentService } from "../src/services/content.js";
import {
  examinationInput,
  categoryInput,
  listInput,
} from "../src/validators/content.js";
const id = "507f1f77bcf86cd799439011";
const draft = {
  title: { en: "Graduate teaching", si: "ගුරු විභාගය" },
  slug: "graduate-teaching",
  description: { en: "Original practice content", si: "" },
  shortDescription: { en: "Teaching examination practice", si: "" },
};
describe("content input boundaries", () => {
  it("accepts independent language covers without initializing them on legacy writes", () => {
    const coverImages = {
      en: "https://example.com/english.png",
      si: "https://example.com/sinhala.png",
    };
    expect(
      examinationInput.parse({ ...draft, coverImages }).coverImages,
    ).toEqual(coverImages);
    expect(
      categoryInput.parse({
        title: draft.title,
        description: draft.description,
        slug: draft.slug,
        coverImages,
      }).coverImages,
    ).toEqual(coverImages);
    expect(examinationInput.parse(draft)).not.toHaveProperty("coverImages");
    expect(() =>
      examinationInput.parse({
        ...draft,
        coverImages: { en: "http://example.com/image.png" },
      }),
    ).toThrow();
    expect(() =>
      examinationInput.parse({
        ...draft,
        coverImages: { fr: "https://example.com/image.png" },
      }),
    ).toThrow();
  });
  it("accepts localized content and supplies safe draft defaults", () => {
    const parsed = examinationInput.parse(draft);
    expect(parsed.status).toBe("draft");
    expect(parsed.title.si).toBe("ගුරු විභාගය");
  });
  it("rejects arbitrary fields and insecure image URLs", () => {
    expect(() => examinationInput.parse({ ...draft, createdBy: id })).toThrow();
    expect(() =>
      examinationInput.parse({
        ...draft,
        coverImage: "http://insecure.example/photo",
      }),
    ).toThrow();
  });
  it("rejects malformed parents and unsafe pagination", () => {
    expect(() =>
      categoryInput.parse({
        title: draft.title,
        slug: draft.slug,
        description: draft.description,
        examination: { $ne: null },
      }),
    ).toThrow();
    expect(() => listInput.parse({ limit: 100000 })).toThrow();
  });
});
describe("content services", () => {
  it("preserves localized images when an older client updates ordinary content", async () => {
    const coverImages = {
      en: "https://example.com/en.png",
      si: "https://example.com/si.png",
    };
    const document = {
      coverImages,
      coverImage: "https://example.com/shared.png",
      save: vi.fn(async function () {
        return this;
      }),
    };
    const service = contentService({
      exams: { findById: async () => document },
    });
    await service.update(
      "examinations",
      id,
      { ...draft, coverImage: document.coverImage },
      id,
    );
    expect(document.coverImages).toEqual(coverImages);
    expect(document.coverImage).toBe("https://example.com/shared.png");
    await service.update(
      "examinations",
      id,
      {
        ...draft,
        coverImage: document.coverImage,
        coverImages: { en: "", si: coverImages.si },
      },
      id,
    );
    expect(document.coverImages).toEqual({ en: "", si: coverImages.si });
  });
  it("records the authenticated creator rather than accepting one from input", async () => {
    const exams = { create: vi.fn(async (value) => value) };
    const service = contentService({ exams });
    const item = await service.create("examinations", draft, id);
    expect(item.createdBy).toBe(id);
    expect(item.status).toBe("draft");
  });
  it("prevents publication beneath a draft parent", async () => {
    const exams = { findById: vi.fn(async () => ({ status: "draft" })) };
    const categories = { create: vi.fn() };
    const service = contentService({ exams, categories });
    await expect(
      service.create(
        "categories",
        {
          title: draft.title,
          description: draft.description,
          slug: "model-papers",
          examination: id,
          status: "published",
        },
        id,
      ),
    ).rejects.toMatchObject({ status: 400 });
    expect(categories.create).not.toHaveBeenCalled();
  });
  it("rejects missing parent examinations", async () => {
    const service = contentService({ exams: { findById: async () => null } });
    await expect(
      service.create(
        "categories",
        {
          title: draft.title,
          description: draft.description,
          slug: "model-papers",
          examination: id,
        },
        id,
      ),
    ).rejects.toMatchObject({ status: 400 });
  });
  it("hides categories under unpublished examinations", async () => {
    const service = contentService({ exams: { findOne: async () => null } });
    await expect(
      service.list("categories", { examination: id }, true),
    ).rejects.toMatchObject({ status: 404 });
  });
  it("does not allow a category to move between examinations", async () => {
    const service = contentService({
      categories: {
        findById: async () => ({ examination: "607f1f77bcf86cd799439011" }),
      },
    });
    await expect(
      service.update(
        "categories",
        id,
        {
          title: draft.title,
          description: draft.description,
          slug: "model-papers",
          examination: id,
        },
        id,
      ),
    ).rejects.toMatchObject({ status: 409 });
  });
  it("escapes search expressions and forces public publication filtering", async () => {
    let filter;
    const chain = {
      select() {
        return this;
      },
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit() {
        return this;
      },
      lean: async () => [],
    };
    const exams = {
      find: (value) => {
        filter = value;
        return chain;
      },
      countDocuments: async () => 0,
    };
    await contentService({ exams }).list(
      "examinations",
      { search: "(a+)+", status: "draft" },
      true,
    );
    expect(filter.status).toBe("published");
    expect(filter.$or[0]["title.en"].test("(a+)+")).toBe(true);
    expect(filter.$or[0]["title.en"].test("aaaa")).toBe(false);
  });
});
