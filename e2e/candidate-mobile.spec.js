import { test, expect } from "@playwright/test";

test("student mobile answers stay clear, saved and reachable across question types", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = "607f1f77bcf86cd799439011";
  const long =
    "මෙම පිළිතුර කියවා නිවැරදි විකල්පය තෝරන්න. This is a longer answer that wraps comfortably onto several lines.";
  const questions = [
    {
      id: "q1",
      type: "single_mcq",
      text: "මුල් අංකය 7 නම් අවසාන අගය කීයද?\nපහත රූපය බලන්න.",
      marks: 2,
      imageUrl: "https://images.test/diagram.svg",
      options: Array.from({ length: 4 }, (_, index) => ({
        id: `a${index}`,
        text: `${index + 1}. ${long}`,
        imageUrl: index === 2 ? "https://images.test/diagram.svg" : "",
      })),
    },
    {
      id: "q2",
      type: "multiple_mcq",
      text: "Select all even numbers.",
      marks: 2,
      options: [
        { id: "b1", text: "2" },
        { id: "b2", text: "4" },
        { id: "b3", text: "5" },
      ],
    },
    {
      id: "q3",
      type: "numerical",
      text: "What is 2 + 2?",
      marks: 2,
      maxLength: 20,
    },
    {
      id: "q4",
      type: "short_answer",
      text: "ඔබගේ පිළිතුර ලියන්න.",
      marks: 2,
      maxLength: 500,
    },
  ];
  const attempt = {
    id,
    paper: id,
    title: { en: "Mobile practice", si: "ජංගම පුහුණුව" },
    status: "active",
    revision: 0,
    current: 0,
    order: questions.map((q) => q.id),
    questionCount: 4,
    answers: {},
    flags: [],
    visited: ["q1"],
    durationSeconds: 1800,
    expiresAt: new Date(Date.now() + 1800000).toISOString(),
    config: {
      allowBack: true,
      allowSkip: true,
      allowJump: true,
      allowFlag: true,
    },
    question: questions[0],
  };
  await page.route("https://images.test/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="300"><rect width="800" height="300" fill="#eef3ff"/><text x="60" y="170" font-size="70">2 + 2 = ?</text></svg>',
    }),
  );
  await page.route("**/api/v1/**", async (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON();
      if (body.answer !== undefined)
        attempt.answers[attempt.question.id] = body.answer;
      if (body.navigateTo !== undefined) {
        attempt.current = body.navigateTo;
        attempt.question = questions[body.navigateTo];
        if (!attempt.visited.includes(attempt.question.id))
          attempt.visited.push(attempt.question.id);
      }
      attempt.revision++;
    }
    return route.fulfill({
      json: { ...attempt, serverNow: new Date().toISOString() },
    });
  });
  await page.goto(`/exam/${id}`);
  await expect(page.locator(".exam-options")).toBeVisible();
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    ).toBe(true);
    const option = page.locator(".exam-option").first();
    expect((await option.boundingBox()).height).toBeGreaterThanOrEqual(58);
    expect(
      await option
        .locator(".option-content")
        .evaluate((node) => parseFloat(getComputedStyle(node).fontSize)),
    ).toBeGreaterThanOrEqual(16);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const options = page.locator(".exam-option");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const heightBefore = (await options.first().boundingBox()).height;
  await options.first().click();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await expect(options.first()).toHaveClass(/selected/);
  expect((await options.first().boundingBox()).height).toBe(heightBefore);
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.reload();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await options.last().click();
  await expect(page.getByRole("radio").last()).toBeChecked();
  await expect(page.getByRole("radio").first()).not.toBeChecked();
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.screenshot({
    path: "test-results/student-mobile-selected.png",
  });
  const navigation = page.locator(".exam-controls");
  await expect(navigation).toBeInViewport();
  await page
    .getByRole("button", { name: "Next question", exact: true })
    .click();
  await expect(page.locator(".exam-question h1")).toBeFocused();
  await expect(page.locator(".exam-question h1")).toBeInViewport();
  await page.getByRole("checkbox").nth(0).check();
  await page.getByRole("checkbox").nth(1).check();
  await expect(page.locator(".exam-option.selected")).toHaveCount(2);
  await page.getByRole("checkbox").nth(0).uncheck();
  await expect(page.locator(".exam-option.selected")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Next question", exact: true })
    .click();
  const numeric = page.getByRole("textbox", {
    name: "Your answer",
    exact: true,
  });
  await expect(numeric).toHaveAttribute("inputmode", "decimal");
  await numeric.fill("4");
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page
    .getByRole("button", { name: "Next question", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Your answer", exact: true })
    .fill("සිංහල පිළිතුර");
  await expect(page.getByRole("status")).toHaveText("Saved");
  await page.getByRole("button", { name: "Questions", exact: true }).click();
  const sheet = page.getByRole("dialog", {
    name: "Question navigator",
    exact: true,
  });
  await sheet
    .getByRole("button", { name: "Question 1, answered", exact: true })
    .click();
  await expect(sheet).not.toBeVisible();
  await expect(page.getByRole("radio").last()).toBeChecked();
  await page.getByRole("button", { name: "Clear answer", exact: true }).click();
  await expect(page.locator(".exam-option.selected")).toHaveCount(0);
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(
    page.getByRole("button", { name: "ඊළඟ ප්‍රශ්නය", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("student discovery, paper choices and start instructions fit phones", async ({
  page,
}) => {
  const id = "507f1f77bcf86cd799439011";
  const exam = {
    _id: id,
    slug: "mobile-practice",
    title: { en: "Competitive examination practice", si: "තරග විභාග පුහුණුව" },
    description: {
      en: "Choose your practice paper.",
      si: "ඔබගේ ප්‍රශ්න පත්‍රය තෝරන්න.",
    },
  };
  const category = {
    ...exam,
    title: { en: "Model papers", si: "ආදර්ශ ප්‍රශ්න පත්‍ර" },
  };
  const paper = {
    id,
    title: exam.title,
    description: exam.description,
    examinationTitle: exam.title,
    categoryTitle: category.title,
    language: "si",
    durationSeconds: 1800,
    questionCount: 50,
    maximumMarks: 100,
    mcqCount: 40,
    shortAnswerCount: 10,
    config: {
      allowBack: true,
      allowSkip: true,
      allowJump: true,
      allowFlag: true,
      passPercentage: 40,
      showResults: true,
      allowReview: true,
      showCorrectAnswers: true,
      leaderboard: true,
      instructions: {
        en: "Read each question carefully.\nChoose the best answer.",
        si: "සෑම ප්‍රශ්නයක්ම හොඳින් කියවන්න.",
      },
    },
  };
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/examinations/mobile-practice"))
      return route.fulfill({ json: { examination: exam } });
    if (path.endsWith(`/papers/${id}`)) return route.fulfill({ json: paper });
    const items = path.endsWith("/papers")
      ? [paper]
      : path.endsWith("/categories")
        ? [category]
        : [exam];
    return route.fulfill({ json: { items, total: 1, page: 1, pages: 1 } });
  });
  for (const path of [
    "/examinations",
    "/examinations/mobile-practice",
    `/examinations/mobile-practice/categories/${id}`,
    `/papers/${id}`,
  ]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    for (const width of [320, 375, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${path} overflow at ${width}`,
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page
    .getByRole("button", { name: "Read instructions & begin", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  expect(
    await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  const nickname = page.getByRole("textbox", {
    name: "Your name or nickname",
    exact: true,
  });
  expect(
    await nickname.evaluate((node) =>
      parseFloat(getComputedStyle(node).fontSize),
    ),
  ).toBeGreaterThanOrEqual(16);
  await nickname.fill("Student");
  await page
    .getByRole("checkbox", {
      name: "I have read and agree to the examination instructions.",
      exact: true,
    })
    .check();
  await expect(
    page.getByRole("button", { name: "Start examination", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Start examination", exact: true })
    .scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Start examination", exact: true }),
  ).toBeInViewport();
  await page.screenshot({
    path: "test-results/student-mobile-instructions.png",
  });
});
