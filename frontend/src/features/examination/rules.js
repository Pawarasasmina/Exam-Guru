export function paperRules(config, durationMinutes, si = false) {
  const tr = (en, sinhala) => (si ? sinhala : en);
  return [
    si
      ? `ඔබට මිනිත්තු ${durationMinutes}ක් ලැබේ. කාලය අවසන් වූ විට සුරැකි පිළිතුරු ස්වයංක්‍රීයව භාර දෙනු ලැබේ.`
      : `You have ${durationMinutes} minutes. Saved answers are submitted automatically when time ends.`,
    config.allowBack
      ? si
        ? "පෙර ප්‍රශ්න වෙත ආපසු ගොස් පිළිතුරු වෙනස් කළ හැක."
        : "You may return to previous questions and change answers."
      : si
        ? "ඉදිරියට ගිය පසු පෙර ප්‍රශ්න වෙත යා නොහැක."
        : "Once you move forward, previous questions are locked.",
    config.allowSkip
      ? si
        ? "පිළිතුරු නොදුන් ප්‍රශ්න මඟහැරිය හැක."
        : "You may skip unanswered questions."
      : si
        ? "ඉදිරියට යාමට පෙර වත්මන් ප්‍රශ්නයට පිළිතුරු දෙන්න."
        : "Answer the current question before moving forward.",
    config.allowJump
      ? tr(
          "You may use the question navigator to jump to questions.",
          "ප්‍රශ්න ලැයිස්තුව භාවිතයෙන් ඔබට අවශ්‍ය ප්‍රශ්නයට යා හැක.",
        )
      : tr(
          "Use Previous and Next to move through the paper.",
          "ප්‍රශ්න අතර යාමට පෙර සහ ඊළඟ බොත්තම් භාවිත කරන්න.",
        ),
    config.allowFlag
      ? tr(
          "Questions may be flagged. A flag does not unlock earlier questions.",
          "පසුව බැලීමට ප්‍රශ්න සලකුණු කළ හැක. සලකුණු කිරීමෙන් අගුළු දැමූ පෙර ප්‍රශ්න විවෘත නොවේ.",
        )
      : tr("Question flagging is disabled.", "ප්‍රශ්න සලකුණු කිරීම අක්‍රිය කර ඇත."),
    config.negativeMarking
      ? tr(
          "Incorrect answers deduct the negative marks configured for that question. The minimum total score is zero.",
          "වැරදි පිළිතුරු සඳහා අදාළ ප්‍රශ්නයට නියම කළ ලකුණු අඩු කෙරේ. මුළු ලකුණු ගණන බිංදුවට වඩා අඩු නොවේ.",
        )
      : tr("There is no negative marking.", "වැරදි පිළිතුරු සඳහා ලකුණු අඩු නොකෙරේ."),
    config.maxAttempts === null
      ? tr(
          "Unlimited attempts per guest browser.",
          "එක් බ්‍රවුසර සැසියකට විභාග වාර ගණනේ සීමාවක් නැත.",
        )
      : tr(
          `Maximum ${config.maxAttempts} attempts per guest browser.`,
          `එක් බ්‍රවුසර සැසියකට උපරිම විභාග වාර ගණන ${config.maxAttempts}කි.`,
        ),
    config.cooldownMinutes
      ? tr(
          `Wait ${config.cooldownMinutes} minutes between attempts.`,
          `විභාග වාර දෙකක් අතර මිනිත්තු ${config.cooldownMinutes}ක් රැඳී සිටින්න.`,
        )
      : tr(
          "There is no cooldown between attempts.",
          "විභාග වාර දෙකක් අතර අනිවාර්ය විරාමයක් නැත.",
        ),
    config.showResults
      ? tr(
          "Your results will be shown after submission.",
          "පිළිතුරු භාර දීමෙන් පසු ඔබගේ ප්‍රතිඵල පෙන්වනු ඇත.",
        )
      : tr(
          "The administrator has disabled result disclosure.",
          "ප්‍රතිඵල පෙන්වීම පරිපාලක විසින් අක්‍රිය කර ඇත.",
        ),
    config.allowReview && config.showResults
      ? config.showCorrectAnswers
        ? tr(
            "Answer review includes correct answers and explanations.",
            "පිළිතුරු සමාලෝචනයේදී නිවැරදි පිළිතුරු සහ පැහැදිලි කිරීම් පෙන්වනු ඇත.",
          )
        : tr(
            "Answer review does not disclose the answer key or explanations.",
            "පිළිතුරු සමාලෝචනයේදී නිවැරදි පිළිතුරු හෝ පැහැදිලි කිරීම් හෙළි නොකෙරේ.",
          )
      : tr("Answer review is disabled.", "පිළිතුරු සමාලෝචනය අක්‍රිය කර ඇත."),
    tr(
      "Answers are saved automatically. The timer continues if you close the page or lose your connection. Offline answers may not be accepted after the deadline.",
      "පිළිතුරු ස්වයංක්‍රීයව සුරැකේ. පිටුව වැසුවද අන්තර්ජාල සම්බන්ධතාව බිඳ වැටුණද කාලය දිගටම ගණනය වේ. කාල සීමාවෙන් පසු උපාංගයේ පමණක් ඇති පිළිතුරු පිළි නොගත හැක.",
    ),
    tr(
      "Guest limits apply to this browser session; clearing browser data or using another device creates a new identity.",
      "විභාග වාර සීමා මෙම බ්‍රවුසර සැසියට අදාළ වේ. බ්‍රවුසර දත්ත මකා දැමීමෙන් හෝ වෙනත් උපාංගයක් භාවිත කිරීමෙන් නව සැසියක් ඇති වේ.",
    ),
  ];
}
