export const normalizeAnswer = (value, caseSensitive = false) => {
  const normalized = String(value)
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ");
  return caseSensitive ? normalized : normalized.toLocaleLowerCase("en");
};
export function answered(value) {
  return Array.isArray(value)
    ? value.length > 0
    : typeof value === "string" && value.trim().length > 0;
}
const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
export function markQuestion(question, answer, negativeMarking = false) {
  if (!answered(answer))
    return { status: "unanswered", awarded: 0, deducted: 0 };
  let correct = false;
  if (question.type.endsWith("mcq"))
    correct =
      Array.isArray(answer) &&
      answer.length === question.correctOptionIds.length &&
      new Set(answer).size === answer.length &&
      question.correctOptionIds.every((id) => answer.includes(id));
  else if (question.type === "short_answer")
    correct = question.acceptedAnswers.some(
      (value) =>
        normalizeAnswer(value, question.caseSensitive) ===
        normalizeAnswer(answer, question.caseSensitive),
    );
  else if (
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(
      String(answer).trim(),
    )
  )
    correct =
      Number.isFinite(Number(answer)) &&
      Math.abs(Number(answer) - question.acceptedValue) <=
        question.tolerance +
          Number.EPSILON * Math.max(1, Math.abs(question.acceptedValue));
  const deducted = correct || !negativeMarking ? 0 : question.negativeMarks;
  return {
    status: correct ? "correct" : "incorrect",
    awarded: correct ? question.marks : -deducted,
    deducted,
  };
}
export function markPaper(questions, answers, config) {
  const details = questions.map((question) => ({
    questionId: question.id,
    ...markQuestion(question, answers[question.id], config.negativeMarking),
  }));
  const maximumMarks = round(questions.reduce((sum, q) => sum + q.marks, 0));
  const finalMarks = round(
    Math.max(
      0,
      details.reduce((sum, item) => sum + item.awarded, 0),
    ),
  );
  const correct = details.filter((item) => item.status === "correct").length;
  const incorrect = details.filter(
    (item) => item.status === "incorrect",
  ).length;
  const percentage = maximumMarks
    ? round((finalMarks / maximumMarks) * 100)
    : 0;
  return {
    totalQuestions: questions.length,
    correct,
    incorrect,
    unanswered: questions.length - correct - incorrect,
    finalMarks,
    maximumMarks,
    percentage,
    accuracy:
      correct + incorrect ? round((correct / (correct + incorrect)) * 100) : 0,
    negativeMarks: round(details.reduce((sum, item) => sum + item.deducted, 0)),
    passed:
      config.passPercentage === null
        ? null
        : (finalMarks / maximumMarks) * 100 >= config.passPercentage,
    details,
  };
}
