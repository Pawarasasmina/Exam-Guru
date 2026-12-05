import { questionInput } from "../validators/examination.js";
export function originalSampleQuestions(language = "en", variant = 1) {
  const si = language === "si";
  const base = variant === 1 ? 12 : 17;
  const answer = base + 8;
  return [
    {
      id: "sample-arithmetic",
      type: "single_mcq",
      text: si ? `${base} + 8 කීයද?` : `What is ${base} + 8?`,
      marks: 2,
      options: [
        { id: "a", text: String(answer - 2) },
        { id: "b", text: String(answer) },
        { id: "c", text: String(answer + 2) },
        { id: "d", text: String(answer + 5) },
      ],
      correctOptionIds: ["b"],
      explanation: si
        ? `${base} ට 8 එකතු කළ විට ${answer} ලැබේ.`
        : `${base} plus 8 equals ${answer}.`,
    },
    {
      id: "sample-percent",
      type: "numerical",
      text: si ? "10000 න් 5% කීයද?" : "Calculate 5% of 10,000.",
      marks: 2,
      acceptedValue: 500,
      tolerance: 0,
      explanation: "10,000 × 5 ÷ 100 = 500.",
    },
    {
      id: "sample-even",
      type: "multiple_mcq",
      text: si ? "සියලු ඉරට්ටේ සංඛ්‍යා තෝරන්න." : "Select all the even numbers.",
      marks: 2,
      options: [
        { id: "a", text: "2" },
        { id: "b", text: "3" },
        { id: "c", text: "4" },
        { id: "d", text: "5" },
      ],
      correctOptionIds: ["a", "c"],
      explanation: si
        ? "2 සහ 4 ඉතිරියක් නැතිව 2 න් බෙදිය හැක."
        : "2 and 4 divide by 2 with no remainder.",
    },
    {
      id: "sample-word",
      type: "short_answer",
      text: si
        ? "අංක 7 සිංහල වචනයෙන් ලියන්න."
        : "Write the English word for the number 7.",
      marks: 2,
      acceptedAnswers: si ? ["හත"] : ["seven"],
      explanation: si ? "7 යනු හත වේ." : "The word is seven.",
    },
    {
      id: "sample-ratio",
      type: "numerical",
      text: si
        ? "50 ක් 3:2 අනුපාතයට බෙදා ඇත. විශාල කොටස කීයද?"
        : "A total of 50 is shared in the ratio 3:2. What is the larger share?",
      marks: 2,
      acceptedValue: 30,
      tolerance: 0,
      explanation: "50 ÷ (3 + 2) × 3 = 30.",
    },
  ].map((question) => questionInput.parse(question));
}
