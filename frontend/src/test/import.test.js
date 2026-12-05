import { describe, it, expect } from "vitest";
import { parseQuestionImport } from "../features/examination/import";
describe("question JSON import", () => {
  it("accepts a questions envelope and preserves Sinhala content", () => {
    const [question] = parseQuestionImport({
      questions: [
        {
          type: "short_answer",
          text: "හත ලියන්න",
          marks: 2,
          acceptedAnswers: ["හත"],
        },
      ],
    });
    expect(question.id).toBeTruthy();
    expect(question.acceptedAnswers).toEqual(["හත"]);
  });
  it("rejects malformed option collections instead of crashing the editor", () => {
    expect(() =>
      parseQuestionImport([{ type: "single_mcq", options: null }]),
    ).toThrow();
  });
  it("rejects duplicate IDs and unsupported question types", () => {
    expect(() =>
      parseQuestionImport([
        { id: "q1", type: "numerical" },
        { id: "q1", type: "short_answer" },
      ]),
    ).toThrow();
    expect(() => parseQuestionImport([{ type: "script" }])).toThrow();
  });
  it("keeps numerical zero distinct from a missing accepted answer", () => {
    expect(
      parseQuestionImport([{ type: "numerical", acceptedValue: 0 }])[0]
        .acceptedValue,
    ).toBe(0);
  });
});
