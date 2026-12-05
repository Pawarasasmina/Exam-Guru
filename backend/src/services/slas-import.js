import {
  questionInput,
  publicationIssues,
  configInput,
} from "../validators/examination.js";

const corrections = {
  "en:SLAS-IQ-2026-004":
    "Entry to a warehouse is permitted only with a permit. Kamal was permitted to enter the warehouse. What must be true?",
  "si:SLAS-IQ-2026-004":
    "අවසර පත්‍රයක් තිබේ නම් පමණක් ගබඩාවට ඇතුළු වීමට අවසර ලැබේ. කමල්ට ගබඩාවට ඇතුළු වීමට අවසර ලැබී ඇත. අනිවාර්යයෙන් සත්‍ය වන්නේ කුමක්ද?",
  "si:SLAS-IQ-2026-005":
    "කණ්ඩායමක 37 දෙනෙක් සිටිති. 21 දෙනෙක් චිත්‍ර අඳිති; 19 දෙනෙක් ගී ගයති; 8 දෙනෙක් දෙකම කරති. චිත්‍ර ඇඳීම හෝ ගී ගැයීම යන දෙකෙන් එකක්වත් නොකරන ගණන කීයද?",
  "en:SLAS-IQ-2026-020":
    "Books loaned by a library: January 125, February 150, March 135, April 170. Comparing each month with the preceding month shown, in which month was the largest increase recorded?",
  "si:SLAS-IQ-2026-020":
    "පුස්තකාලයක ණයට දුන් පොත්: ජනවාරි 125, පෙබරවාරි 150, මාර්තු 135, අප්‍රේල් 170. දී ඇති සෑම මාසයක්ම එයට පෙර දී ඇති මාසය සමඟ සසඳන විට වැඩිම වර්ධනය සිදුවූයේ කුමන මාසයේද?",
};

export function convertSlasBundle(bundle, file, sha256) {
  if (
    !["en", "si"].includes(bundle.language) ||
    bundle.questions?.length !== 100 ||
    bundle.questionCount !== 100
  )
    throw new Error(
      "Expected a reviewed 100-question English or Sinhala bundle",
    );
  const { questions, ...metadata } = bundle;
  const seen = new Set();
  return questions.map((original) => {
    if (seen.has(original.id) || original.language !== bundle.language)
      throw new Error("Duplicate ID or inconsistent language");
    seen.add(original.id);
    if (!["mcq", "short_answer"].includes(original.type))
      throw new Error("Unsupported source type");
    if (
      original.type === "short_answer" &&
      !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(original.correctAnswer))
    )
      throw new Error("Expected a numerical answer");
    const corrected = corrections[`${bundle.language}:${original.id}`];
    const steps = original.solutionSteps || [];
    const explanation = [
      original.explanation,
      ...steps.map((step, index) => `${index + 1}. ${step}`),
    ]
      .filter(Boolean)
      .join("\n\n");
    const question = questionInput.parse({
      id: original.id,
      type: original.type === "mcq" ? "single_mcq" : "numerical",
      text: corrected || original.question,
      marks: original.marks,
      negativeMarks: 0,
      options:
        original.type === "mcq"
          ? original.options.map(({ id, text }) => ({ id, text }))
          : [],
      correctOptionIds:
        original.type === "mcq" ? [original.correctOptionId] : [],
      acceptedValue:
        original.type === "short_answer"
          ? Number(original.correctAnswer)
          : null,
      tolerance: 0,
      explanation,
    });
    const issues = publicationIssues([question], configInput.parse({}));
    if (issues.length) throw new Error(`${original.id}: ${issues.join(", ")}`);
    return {
      importKey: `slas-iq-2026:${bundle.language}:${original.id}`,
      question,
      language: bundle.language,
      tags: ["SLAS", "IQ", original.category, original.difficulty].filter(
        Boolean,
      ),
      status: "draft",
      source: {
        file,
        sha256,
        metadata,
        original,
        wordingCorrected: Boolean(corrected),
        citationVerified: false,
      },
    };
  });
}
