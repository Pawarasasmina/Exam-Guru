export function paperRules(config, durationMinutes, si = false) {
  return [
    si
      ? `කාලය මිනිත්තු ${durationMinutes}කි. කාලය අවසානයේ සුරැකි පිළිතුරු ඉදිරිපත් වේ.`
      : `You have ${durationMinutes} minutes. Saved answers are submitted automatically when time ends.`,
    config.allowBack
      ? si
        ? "පෙර ප්‍රශ්න වෙත ආපසු යා හැක."
        : "You may return to previous questions and change answers."
      : si
        ? "ඉදිරියට ගිය පසු පෙර ප්‍රශ්න වෙත යා නොහැක."
        : "Once you move forward, previous questions are locked.",
    config.allowSkip
      ? si
        ? "ප්‍රශ්න මඟහැරිය හැක."
        : "You may skip unanswered questions."
      : si
        ? "ඉදිරියට යාමට පෙර වත්මන් ප්‍රශ්නයට පිළිතුරු දෙන්න."
        : "Answer the current question before moving forward.",
    config.allowJump
      ? "You may use the question navigator to jump to questions."
      : "Use Previous and Next to move through the paper.",
    config.allowFlag
      ? "Questions may be flagged. A flag does not unlock earlier questions."
      : "Question flagging is disabled.",
    config.negativeMarking
      ? "Incorrect answers deduct the negative marks configured for that question. The minimum total score is zero."
      : "There is no negative marking.",
    config.maxAttempts === null
      ? "Unlimited attempts per guest browser."
      : `Maximum ${config.maxAttempts} attempts per guest browser.`,
    config.cooldownMinutes
      ? `Wait ${config.cooldownMinutes} minutes between attempts.`
      : "There is no cooldown between attempts.",
    config.showResults
      ? "Your results will be shown after submission."
      : "The administrator has disabled result disclosure.",
    config.allowReview && config.showResults
      ? config.showCorrectAnswers
        ? "Answer review includes correct answers and explanations."
        : "Answer review does not disclose the answer key or explanations."
      : "Answer review is disabled.",
    "Answers are saved automatically. The timer continues if you close the page or lose your connection. Offline answers may not be accepted after the deadline.",
    "Guest limits apply to this browser session; clearing browser data or using another device creates a new identity.",
  ];
}
