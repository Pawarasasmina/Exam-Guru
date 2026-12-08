import { describe, expect, it } from "vitest";
import { cropBounds } from "../features/examination/imageCrop";

describe("image crop coordinates", () => {
  it("keeps a question diagram whole with original proportions", () => {
    expect(cropBounds(600, 900, 600 / 900)).toEqual({
      x: 0,
      y: 0,
      width: 600,
      height: 900,
    });
  });
  it("crops a portrait to a wide cover and positions within image bounds", () => {
    const top = cropBounds(900, 1200, 16 / 9, 1, 0, 0);
    const bottom = cropBounds(900, 1200, 16 / 9, 1, 100, 100);
    expect(top.y).toBe(0);
    expect(bottom.y + bottom.height).toBe(1200);
    expect(bottom.width / bottom.height).toBeCloseTo(16 / 9);
    const zoom = cropBounds(900, 1200, 1, 3, 100, 100);
    expect(zoom.width).toBe(300);
    expect(zoom.x + zoom.width).toBe(900);
    expect(zoom.y + zoom.height).toBe(1200);
  });
});
