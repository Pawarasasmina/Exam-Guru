import { describe, it, expect } from "vitest";
import { validImage } from "../src/routes/resources.js";
describe("image upload boundaries", () => {
  it("rejects spoofed MIME types and executable content", () => {
    expect(
      validImage(Buffer.from('<svg onload="alert(1)"></svg>'), "image/png"),
    ).toBe(false);
    expect(validImage(Buffer.from("MZ executable"), "image/jpeg")).toBe(false);
  });
  it("accepts only known image signatures with matching MIME types", () => {
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(validImage(png, "image/png")).toBe(true);
    expect(validImage(png, "image/webp")).toBe(false);
    expect(validImage(Buffer.from("RIFFxxxxWEBP"), "image/webp")).toBe(true);
    expect(validImage(Buffer.from([255, 216, 255, 0]), "image/jpeg")).toBe(
      true,
    );
  });
});
