import { test, expect } from "@playwright/test";

test("Sinhala start dialog translates facts, every rule and server feedback", async ({
  page,
}) => {
  const id = "507f1f77bcf86cd799439011";
  await page.addInitScript(() =>
    localStorage.setItem("exam-guru-language", "si"),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/guest"))
      return route.fulfill({ json: { ready: true } });
    if (path.endsWith("/nickname-availability"))
      return route.fulfill({ json: { available: true } });
    if (path.endsWith("/attempts"))
      return route.fulfill({
        status: 409,
        json: {
          error:
            "This nickname is already used on this leaderboard. Choose another nickname or keep your result private.",
        },
      });
    return route.fulfill({
      json: {
        id,
        version: id,
        title: { en: "Practice", si: "බුද්ධි පරීක්ෂණ පුහුණුව" },
        description: { en: "Practice", si: "පුහුණු ප්‍රශ්න පත්‍රය" },
        examinationTitle: { si: "විභාගය", en: "Examination" },
        categoryTitle: { si: "ආදර්ශ ප්‍රශ්න පත්‍ර", en: "Model papers" },
        durationSeconds: 5400,
        questionCount: 50,
        maximumMarks: 100,
        mcqCount: 34,
        shortAnswerCount: 16,
        config: {
          leaderboard: true,
          allowBack: true,
          allowSkip: true,
          allowJump: true,
          allowFlag: true,
          negativeMarking: true,
          maxAttempts: 2,
          cooldownMinutes: 15,
          showResults: true,
          allowReview: true,
          showCorrectAnswers: true,
          instructions: { en: "", si: "ප්‍රශ්න හොඳින් කියවන්න." },
        },
      },
    });
  });
  await page.goto(`/papers/${id}`);
  await page
    .getByRole("button", { name: "උපදෙස් කියවා ආරම්භ කරන්න", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("summary").click();
  await expect(dialog.locator(".exam-rules")).toContainText(
    "විභාග වාර දෙකක් අතර මිනිත්තු 15",
  );
  expect(await dialog.innerText()).not.toMatch(/[A-Za-z]/u);
  await page.screenshot({ path: "test-results/sinhala-start-rules.png" });
  await dialog.locator("summary").click();
  await page
    .getByRole("textbox", { name: "නම හෝ අන්වර්ථ නාමය", exact: true })
    .fill("පවන්");
  await expect(page.locator("#nickname-feedback")).toContainText("භාවිත කළ හැක");
  await dialog.getByRole("checkbox").first().check();
  await dialog.getByRole("checkbox").last().check();
  await page.screenshot({ path: "test-results/sinhala-start-form.png" });
  await page
    .getByRole("button", { name: "විභාගය ආරම්භ කරන්න", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText("දැනටමත් භාවිතයේ ඇත");
  expect(await dialog.innerText()).not.toMatch(/[A-Za-z]/u);
});

test("Sinhala bank editor and analytics show localized UI while retaining API enum values", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("exam-guru-language", "si"),
  );
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: { admin: { id: "admin", name: "පරිපාලක", role: "super_admin" } },
      });
    if (path.endsWith("/analytics"))
      return route.fulfill({
        json: {
          attempts: 0,
          active: 0,
          finalized: 0,
          averagePercentage: 0,
          completionRate: 0,
          papers: 0,
          trend: [],
        },
      });
    return route.fulfill({ json: { items: [], page: 1, pages: 0, total: 0 } });
  });
  await page.goto("/admin/question-bank");
  await page
    .getByRole("button", { name: "නව ප්‍රශ්නයක් එක් කරන්න", exact: true })
    .click();
  const editor = page.locator(".question-editor");
  expect(
    (await editor.innerText()).replace(/PNG|JPEG|WebP|MB/gu, ""),
  ).not.toMatch(/[A-Za-z]/u);
  await expect(
    page.getByRole("combobox", { name: "ප්‍රශ්න වර්ගය", exact: true }),
  ).toHaveValue("single_mcq");
  await page
    .getByRole("textbox", { name: "ප්‍රශ්න පෙළ", exact: true })
    .fill("Original authored English question");
  await expect(
    page.getByRole("textbox", { name: "ප්‍රශ්න පෙළ", exact: true }),
  ).toHaveValue("Original authored English question");
  await page.goto("/admin/analytics");
  await expect(
    page.getByRole("heading", { name: "විශ්ලේෂණ", exact: true }),
  ).toBeVisible();
  expect(await page.locator(".analytics-metrics").innerText()).not.toMatch(
    /[A-Za-z]/u,
  );
});
