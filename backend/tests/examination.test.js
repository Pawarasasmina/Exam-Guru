import { describe, it, expect } from "vitest";
import {
  configInput,
  questionInput,
  publicationIssues,
  nicknameInput,
} from "../src/validators/examination.js";
import {
  markPaper,
  markQuestion,
  normalizeAnswer,
} from "../src/services/marking.js";
import {
  canNavigate,
  attemptView,
  validateAnswer,
  shuffle,
} from "../src/services/attempts.js";
import { originalSampleQuestions } from "../src/services/sample-questions.js";
const mcq = questionInput.parse({
  id: "q1",
  type: "single_mcq",
  text: "2 + 2?",
  marks: 2,
  negativeMarks: 0.5,
  options: [
    { id: "a", text: "4" },
    { id: "b", text: "5" },
  ],
  correctOptionIds: ["a"],
});
const short = questionInput.parse({
  id: "q2",
  type: "short_answer",
  text: "Longest river?",
  marks: 2,
  acceptedAnswers: ["Mahaweli River", "මහවැලි ගඟ"],
  explanation: "Private explanation",
});
const config = configInput.parse({});
describe("question publication", () => {
  it("provides valid original sample questions in both languages", () => {
    for (const language of ["en", "si"])
      for (const variant of [1, 2])
        expect(
          publicationIssues(originalSampleQuestions(language, variant), config),
        ).toEqual([]);
  });
  it("rejects empty papers and duplicate question IDs", () => {
    expect(publicationIssues([], config)).toHaveLength(1);
    expect(publicationIssues([mcq, mcq], config)).toContain(
      "Question IDs must be unique",
    );
  });
  it("validates correct option IDs and complete options", () => {
    expect(
      publicationIssues(
        [{ ...mcq, correctOptionIds: ["unknown"] }],
        config,
      ).join(),
    ).toContain("valid correct options");
    expect(
      publicationIssues([{ ...mcq, options: [] }], config).join(),
    ).toContain("two complete options");
  });
  it("requires accepted text or numerical answers", () => {
    expect(
      publicationIssues([{ ...short, acceptedAnswers: [] }], config).join(),
    ).toContain("accepted answer");
    expect(
      publicationIssues(
        [{ ...short, type: "numerical", acceptedValue: null }],
        config,
      ).join(),
    ).toContain("numerical value");
  });
  it("enforces the paper mode and compatible navigation configuration", () => {
    expect(
      publicationIssues([short], { ...config, mode: "mcq" }).join(),
    ).toContain("question mode");
    expect(() =>
      configInput.parse({ allowBack: false, allowJump: true }),
    ).toThrow();
  });
  it("rejects reserved object keys in question identifiers", () => {
    expect(() => questionInput.parse({ ...mcq, id: "__proto__" })).toThrow();
  });
  it("validates nickname length and strips no meaningful Sinhala characters", () => {
    expect(nicknameInput.parse("  නිමල්  ")).toBe("නිමල්");
    expect(() => nicknameInput.parse("<script>")).toThrow();
    expect(() => nicknameInput.parse("a")).toThrow();
  });
});
describe("deterministic marking", () => {
  it("marks MCQs and exact multiple-answer sets", () => {
    expect(markQuestion(mcq, ["a"]).status).toBe("correct");
    expect(
      markQuestion(
        { ...mcq, type: "multiple_mcq", correctOptionIds: ["a", "b"] },
        ["b", "a"],
      ).status,
    ).toBe("correct");
    expect(
      markQuestion(
        { ...mcq, type: "multiple_mcq", correctOptionIds: ["a", "b"] },
        ["a"],
      ).status,
    ).toBe("incorrect");
  });
  it("normalizes whitespace, English case and Unicode without fuzzy matching", () => {
    expect(markQuestion(short, "  MAHAWELI   river ").status).toBe("correct");
    expect(markQuestion(short, "මහවැලි ගඟ").status).toBe("correct");
    expect(markQuestion(short, "Mahawaly").status).toBe("incorrect");
    expect(normalizeAnswer(" A  B ", true)).toBe("A B");
  });
  it("honors case-sensitive text matching", () => {
    expect(
      markQuestion({ ...short, caseSensitive: true }, "mahaweli river").status,
    ).toBe("incorrect");
  });
  it("never coerces blank numerical answers into zero and honors tolerance", () => {
    const numeric = {
      ...short,
      type: "numerical",
      acceptedValue: 0,
      tolerance: 0.1,
    };
    expect(markQuestion(numeric, " ").status).toBe("unanswered");
    expect(markQuestion(numeric, "0.05").status).toBe("correct");
    expect(markQuestion(numeric, "0.11").status).toBe("incorrect");
    expect(markQuestion(numeric, "Infinity").status).toBe("incorrect");
  });
  it("calculates negative marks, zero floors, accuracy and pass status safely", () => {
    const result = markPaper(
      [mcq, short],
      { q1: ["b"], q2: "Mahaweli River" },
      { ...config, negativeMarking: true, passPercentage: 50 },
    );
    expect(result).toMatchObject({
      correct: 1,
      incorrect: 1,
      unanswered: 0,
      finalMarks: 1.5,
      maximumMarks: 4,
      accuracy: 50,
      percentage: 37.5,
      passed: false,
    });
    expect(
      markPaper([mcq], { q1: ["b"] }, { ...config, negativeMarking: true })
        .finalMarks,
    ).toBe(0);
    expect(markPaper([mcq], {}, config)).toMatchObject({
      accuracy: 0,
      percentage: 0,
      passed: null,
      unanswered: 1,
    });
  });
});
describe("navigation and privacy", () => {
  const attempt = {
    _id: "a",
    paper: "p",
    version: "v",
    status: "active",
    order: ["q1", "q2"],
    current: 0,
    optionOrder: { q1: ["b", "a"] },
    answers: {},
    flags: [],
    visited: ["q1"],
    revision: 0,
  };
  it("enforces sequential navigation, no skipping, bounds and locked previous questions", () => {
    expect(
      canNavigate(attempt, { ...config, allowSkip: false }, 1, false),
    ).toBe(false);
    expect(canNavigate(attempt, config, 5, true)).toBe(false);
    expect(
      canNavigate(
        { ...attempt, current: 1 },
        { ...config, allowBack: false },
        0,
        true,
      ),
    ).toBe(false);
    expect(canNavigate(attempt, { ...config, allowJump: false }, 1, true)).toBe(
      true,
    );
  });
  it("validates answer type, membership and maximum length", () => {
    expect(() => validateAnswer(mcq, ["missing"])).toThrow();
    expect(() => validateAnswer(mcq, ["a", "b"])).toThrow();
    expect(() => validateAnswer(short, "a".repeat(501))).toThrow();
  });
  it("delivers only the current question and never answer keys or explanations", () => {
    const view = attemptView(attempt, {
      snapshot: { config, questions: [mcq, short] },
    });
    expect(view.question.options.map((o) => o.id)).toEqual(["b", "a"]);
    expect(JSON.stringify(view)).not.toContain("correctOptionIds");
    expect(JSON.stringify(view)).not.toContain("acceptedAnswers");
    expect(JSON.stringify(view)).not.toContain("Private explanation");
    expect(view).not.toHaveProperty("guest");
  });
  it("hides results when disclosure is disabled", () => {
    expect(
      attemptView(
        { ...attempt, status: "finalized", result: { finalMarks: 99 } },
        {
          snapshot: {
            config: { ...config, showResults: false },
            questions: [mcq, short],
          },
        },
      ).result,
    ).toBeNull();
  });
  it("randomizes without dropping or duplicating values", () => {
    expect(shuffle(["a", "b", "c"]).sort()).toEqual(["a", "b", "c"]);
  });
});
