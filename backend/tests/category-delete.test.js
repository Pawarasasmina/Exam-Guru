import { describe, it, expect, vi } from "vitest";
import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { contentService } from "../src/services/content.js";
import { contentRoutes } from "../src/routes/content.js";
import { HttpError } from "../src/utils/errors.js";
const id = "507f1f77bcf86cd799439011";
const exam = "607f1f77bcf86cd799439011";
function setup({ used = false, missing = false } = {}) {
  const categories = {
    findOneAndDelete: vi.fn(async () =>
      missing ? null : { examinations: [exam] },
    ),
  };
  const exams = { updateMany: vi.fn(async () => ({})) };
  const papers = {
    exists: vi.fn(() => ({ session: async () => (used ? { _id: id } : null) })),
  };
  const transaction = vi.fn((work) => work("test-session"));
  return {
    service: contentService({ categories, exams, papers, transaction }),
    categories,
    exams,
    papers,
    transaction,
  };
}
describe("safe category deletion", () => {
  it("deletes an unused category within a transaction and invalidates assigned exam revisions", async () => {
    const { service, categories, exams, transaction } = setup();
    await service.deleteCategory(id);
    expect(transaction).toHaveBeenCalledOnce();
    expect(categories.findOneAndDelete).toHaveBeenCalledWith(
      { _id: id },
      { session: "test-session" },
    );
    expect(exams.updateMany.mock.calls[0][1]).toEqual({
      $inc: { categoryAssignmentRevision: 1 },
    });
  });
  it("rejects deletion when any papers reference the category, aborting the transaction", async () => {
    const { service, exams } = setup({ used: true });
    await expect(service.deleteCategory(id)).rejects.toMatchObject({
      status: 409,
    });
    expect(exams.updateMany).not.toHaveBeenCalled();
  });
  it("returns 404 for a missing category", async () => {
    await expect(
      setup({ missing: true }).service.deleteCategory(id),
    ).rejects.toMatchObject({ status: 404 });
  });
  it("rejects invalid identifiers before opening a transaction", async () => {
    const { service, transaction } = setup();
    await expect(service.deleteCategory("invalid")).rejects.toThrow();
    expect(transaction).not.toHaveBeenCalled();
  });
});
describe("category delete authorization", () => {
  function appFor(role) {
    const deleted = vi.fn(async () => {});
    const app = express();
    app.use(cookieParser());
    const auth = {
      authenticate: async () => {
        if (!role) throw new HttpError(401, "Please sign in");
        return { role };
      },
    };
    app.use(contentRoutes(auth, { deleteCategory: deleted }));
    app.use((error, _req, res, _next) =>
      res.status(error.status || 500).json({ error: error.message }),
    );
    return { app, deleted };
  }
  it("allows content managers", async () => {
    const { app, deleted } = appFor("content_manager");
    expect((await request(app).delete(`/admin/categories/${id}`)).status).toBe(
      204,
    );
    expect(deleted).toHaveBeenCalledWith(id);
  });
  it("rejects question editors", async () => {
    const { app, deleted } = appFor("question_editor");
    expect((await request(app).delete(`/admin/categories/${id}`)).status).toBe(
      403,
    );
    expect(deleted).not.toHaveBeenCalled();
  });
  it("requires authentication", async () => {
    const { app, deleted } = appFor();
    expect((await request(app).delete(`/admin/categories/${id}`)).status).toBe(
      401,
    );
    expect(deleted).not.toHaveBeenCalled();
  });
});
