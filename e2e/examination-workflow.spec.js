import { test, expect } from "@playwright/test";
const paperId = "507f1f77bcf86cd799439011";
const attemptId = "607f1f77bcf86cd799439011";
const questionText = "මුල් අංකය 2 නම් එයට 2 එකතු කරන්න.\nඅවසාන අගය කීයද?";
const config = {
  mode: "mixed",
  allowBack: true,
  allowSkip: true,
  allowJump: true,
  allowFlag: true,
  randomizeQuestions: false,
  randomizeOptions: false,
  negativeMarking: false,
  passPercentage: 50,
  showResults: true,
  allowReview: true,
  showCorrectAnswers: true,
  leaderboard: true,
  maxAttempts: null,
  cooldownMinutes: 0,
  instructions: { en: "", si: "" },
};
test("admin builds and publishes a paper; candidate completes, refreshes and reviews it", async ({
  page,
}) => {
  let questions = [];
  let revision = 0;
  let publication = 0;
  let attempt;
  await page.route("**/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const method = route.request().method();
    const body = ["POST", "PUT", "PATCH"].includes(method)
      ? route.request().postDataJSON() || {}
      : {};
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: { id: paperId, name: "Test Admin", role: "super_admin" },
        },
      });
    if (path.endsWith("/builder")) {
      if (method === "PUT") {
        questions = body.questions;
        revision++;
        return route.fulfill({ json: { revision } });
      }
      return route.fulfill({
        json: {
          paper: {
            _id: paperId,
            title: { en: "Original aptitude practice", si: "" },
            durationMinutes: 30,
            language: "si",
          },
          config,
          questions,
          revision,
        },
      });
    }
    if (path.endsWith("/publish")) {
      publication++;
      revision++;
      return route.fulfill({
        json: { version: paperId, number: publication, revision },
      });
    }
    if (path.endsWith("/guest"))
      return route.fulfill({ json: { ready: true } });
    const summary = {
      id: paperId,
      version: paperId,
      versionNumber: publication,
      title: { en: "Original aptitude practice", si: "" },
      examinationTitle: { en: "Banking Exams", si: "" },
      categoryTitle: { en: "Model Papers", si: "" },
      description: { en: "Original practice content", si: "" },
      config,
      language: "en",
      durationSeconds: 1800,
      questionCount: questions.length,
      maximumMarks: 1,
      mcqCount: 1,
      shortAnswerCount: 0,
    };
    const view = () => ({ ...attempt, serverNow: new Date().toISOString() });
    if (path === `/api/v1/papers/${paperId}`)
      return route.fulfill({ json: summary });
    if (path.endsWith("/attempts") && method === "POST") {
      const q = questions[0];
      attempt = {
        id: attemptId,
        paper: paperId,
        version: paperId,
        nickname: body.nickname,
        consent: body.consent,
        title: summary.title,
        examinationTitle: summary.examinationTitle,
        status: "active",
        revision: 0,
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1800000).toISOString(),
        durationSeconds: 1800,
        current: 0,
        order: [q.id],
        answers: {},
        flags: [],
        visited: [q.id],
        question: {
          id: q.id,
          text: q.text,
          type: q.type,
          marks: q.marks,
          maxLength: q.maxLength,
          options: q.options,
        },
        config,
        questionCount: 1,
      };
      return route.fulfill({ status: 201, json: view() });
    }
    if (path.endsWith("/submit")) {
      attempt.status = "finalized";
      attempt.question = null;
      attempt.completionDurationSeconds = 5;
      attempt.result = {
        correct: 1,
        incorrect: 0,
        unanswered: 0,
        accuracy: 100,
        finalMarks: 1,
        maximumMarks: 1,
        percentage: 100,
        negativeMarks: 0,
        passed: true,
      };
      return route.fulfill({ json: view() });
    }
    if (path.endsWith("/review"))
      return route.fulfill({
        json: {
          ...view(),
          review: [
            {
              ...questions[0],
              questionId: questions[0].id,
              status: "correct",
              awarded: 1,
              answer: attempt.answers[questions[0].id],
            },
          ],
        },
      });
    if (path === `/api/v1/attempts/${attemptId}`) {
      if (method === "PATCH") {
        if (body.answer !== undefined)
          attempt.answers[attempt.question.id] = body.answer;
        if (body.flagged !== undefined)
          attempt.flags = body.flagged ? [attempt.question.id] : [];
        attempt.revision++;
      }
      return route.fulfill({ json: view() });
    }
    return route.fulfill({ json: { items: [], total: 0, pages: 0 } });
  });
  await page.goto(`/admin/papers/${paperId}/build`);
  await expect(
    page.getByRole("heading", {
      name: "Original aptitude practice",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Question builder", exact: true })
    .click();
  await page.getByRole("button", { name: "Add MCQ", exact: true }).click();
  await page.getByLabel("Question text", { exact: true }).fill(questionText);
  await page.getByLabel("Option 1 text", { exact: true }).fill("4");
  await page.getByLabel("Option 2 text", { exact: true }).fill("5");
  await page.getByLabel("Option 1 correct", { exact: true }).check();
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Saved at");
  await page
    .getByRole("button", { name: "Preview & publish", exact: true })
    .click();
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `preview overflow at ${width}`,
    ).toBe(true);
  }
  await page.screenshot({
    path: "test-results/paper-builder-preview.png",
    fullPage: true,
  });
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Publish examination", exact: true })
    .click();
  await expect(
    page.getByText("Version 1 published.", { exact: false }),
  ).toBeVisible();
  expect(publication).toBe(1);
  await page.getByRole("link", { name: "View candidate instructions" }).click();
  await page.getByRole("button", { name: "Read instructions & begin" }).click();
  const dialog = page.getByRole("dialog", {
    name: "Original aptitude practice",
  });
  await dialog
    .getByLabel("Your name or nickname", { exact: true })
    .fill("Practice candidate");
  await dialog
    .getByRole("checkbox", {
      name: "I have read and agree to the examination instructions.",
    })
    .check();
  await dialog
    .getByRole("button", { name: "Start examination", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: questionText.replace("\n", " "),
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("radio").first().check();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.context().setOffline(true);
  await page.getByRole("radio").last().check();
  await expect(page.getByRole("status")).toContainText("Offline");
  await page.context().setOffline(false);
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.getByRole("radio").first().check();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.reload();
  await expect(page.getByRole("radio").first()).toBeChecked();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `exam overflow at ${width}`,
    ).toBe(true);
    expect(
      await page
        .locator(".exam-question h1")
        .evaluate(
          (node) =>
            parseFloat(getComputedStyle(node).wordSpacing) /
            parseFloat(getComputedStyle(node).fontSize),
        ),
    ).toBeCloseTo(0.04, 2);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: "test-results/sinhala-exam-mobile.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Finish examination", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm submission", exact: true })
    .click();
  await expect(page.getByText("100%", { exact: true }).first()).toBeVisible();
  await page
    .getByRole("button", { name: "Review answers", exact: true })
    .click();
  await expect(
    page.getByText("Accepted answer", { exact: true }),
  ).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `review overflow at ${width}`,
    ).toBe(true);
    await expect(page.locator(".review-card")).toHaveAttribute("lang", "si");
  }
  await page.screenshot({
    path: "test-results/examination-result.png",
    fullPage: true,
  });
  expect(attempt.status).toBe("finalized");
});
