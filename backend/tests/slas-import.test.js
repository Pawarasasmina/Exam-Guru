import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { convertSlasBundle } from "../src/services/slas-import.js";

describe("reviewed SLAS import", () => {
  const bundles = [
    "D:/exam-guru-slas-iq-100-en.json",
    "D:/exam-guru-slas-iq-100.json",
  ];
  // Source fixtures are user-owned files: skip this local integration check elsewhere.
  let sources;
  try {
    sources = bundles.map((file) =>
      JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")),
    );
  } catch {
    sources = null;
  }
  it.skipIf(!sources)(
    "preserves bilingual records, reasoning and approved draft policies",
    () => {
      const original = JSON.stringify(sources);
      const entries = sources.flatMap((bundle) =>
        convertSlasBundle(bundle, "fixture.json", "hash"),
      );
      expect(entries).toHaveLength(200);
      expect(new Set(entries.map((entry) => entry.importKey)).size).toBe(200);
      expect(
        entries.filter((entry) => entry.question.type === "numerical"),
      ).toHaveLength(66);
      expect(
        entries.filter((entry) => entry.source.wordingCorrected),
      ).toHaveLength(5);
      for (const entry of entries) {
        expect(entry.status).toBe("draft");
        expect(entry.question.negativeMarks).toBe(0);
        expect(entry.question.explanation).toContain(
          entry.source.original.explanation,
        );
        for (const step of entry.source.original.solutionSteps)
          expect(entry.question.explanation).toContain(step);
      }
      expect(JSON.stringify(sources)).toBe(original);
      expect(
        convertSlasBundle(sources[0], "fixture.json", "hash").map(
          (entry) => entry.importKey,
        ),
      ).toEqual(entries.slice(0, 100).map((entry) => entry.importKey));
    },
  );
});
