import { describe, expect, it } from "vitest";
import { validateApiResponse } from "../services/api";

describe("API deployment response validation", () => {
  it("rejects a successful HTML fallback so query error UI can render", () => {
    expect(() =>
      validateApiResponse({
        status: 200,
        data: "<!doctype html><html></html>",
      }),
    ).toThrow("API proxy");
  });
  it("preserves JSON responses and empty success responses", () => {
    const response = { status: 200, data: { items: [] } };
    expect(validateApiResponse(response)).toBe(response);
    expect(validateApiResponse({ status: 204, data: null }).data).toBeNull();
    expect(validateApiResponse({ status: 204, data: "" }).data).toBe("");
  });
});
