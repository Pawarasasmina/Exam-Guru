import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import i18n from "../locales/i18n";
import { paperRules } from "../features/examination/rules";
import { translateUiText, useUiText } from "../locales/ui";
import { errorMessage } from "../services/api";

afterEach(async () => {
  cleanup();
  await i18n.changeLanguage("en");
});
describe("Sinhala interface localization", () => {
  it("translates every rule branch without changing its policy or numeric limits", () => {
    for (const enabled of [true, false]) {
      const rules = paperRules(
        {
          allowBack: enabled,
          allowSkip: enabled,
          allowJump: enabled,
          allowFlag: enabled,
          negativeMarking: enabled,
          maxAttempts: enabled ? null : 2,
          cooldownMinutes: enabled ? 0 : 15,
          showResults: enabled,
          allowReview: enabled,
          showCorrectAnswers: enabled,
        },
        90,
        true,
      );
      expect(rules).toHaveLength(12);
      expect(
        rules.every(
          (rule) => /[\u0D80-\u0DFF]/u.test(rule) && !/[A-Za-z]/u.test(rule),
        ),
      ).toBe(true);
      expect(rules[0]).toContain("90");
      if (!enabled) {
        expect(rules[6]).toContain("2");
        expect(rules[7]).toContain("15");
      }
    }
    expect(
      paperRules(
        { showResults: true, allowReview: true, showCorrectAnswers: false },
        30,
        true,
      )[9],
    ).toContain("හෙළි නොකෙරේ");
  });
  it("switches labels live while option values and unknown authored text remain intact", async () => {
    function Example() {
      const ui = useUiText();
      return (
        <>
          <p>{ui("View leaderboard")}</p>
          <select aria-label="Review filter">
            <option value="correct">{ui("correct")}</option>
          </select>
        </>
      );
    }
    render(<Example />);
    expect(screen.getByText("View leaderboard")).toBeInTheDocument();
    await act(async () => {
      await i18n.changeLanguage("si");
    });
    expect(screen.getByText("ලකුණු පුවරුව බලන්න")).toBeInTheDocument();
    expect(screen.getByRole("option")).toHaveTextContent("නිවැරදි");
    expect(screen.getByRole("combobox")).toHaveValue("correct");
    expect(translateUiText("Original question text", true)).toBe(
      "Original question text",
    );
    expect(translateUiText("constructor", true)).toBe("constructor");
    expect(translateUiText(" minutes", true)).toBe(" මිනිත්තු");
  });
  it("localizes API failure feedback while preserving English responses in English mode", async () => {
    await i18n.changeLanguage("si");
    expect(
      errorMessage({
        response: { status: 429, data: { error: "Rate limit exceeded" } },
      }),
    ).toContain("ඉල්ලීම්");
    await i18n.changeLanguage("en");
    expect(
      errorMessage({
        response: { status: 429, data: { error: "Rate limit exceeded" } },
      }),
    ).toBe("Rate limit exceeded");
  });
});
