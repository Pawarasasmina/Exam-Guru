import { describe, it, expect } from "vitest";
import { csvCell } from "../src/services/csv.js";
describe("attempt export encoding", () => {
  it("quotes commas, quotes and preserves Sinhala text", () => {
    expect(csvCell('A, "B"')).toBe('"A, ""B"""');
    expect(csvCell("නිමල්")).toBe('"නිමල්"');
  });
  it("neutralizes spreadsheet formula prefixes in nicknames", () => {
    expect(csvCell("=1+1")).toBe('"\'=1+1"');
    expect(csvCell("  @SUM(A1)")).toBe('"\'  @SUM(A1)"');
  });
});
