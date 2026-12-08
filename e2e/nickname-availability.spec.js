import { test, expect } from "@playwright/test";

test("nickname feedback is debounced, cached, accessible and confirmed at start", async ({
  page,
}) => {
  const id = "507f1f77bcf86cd799439011";
  let checks = 0,
    guests = 0,
    starts = 0;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/guest")) {
      guests++;
      return route.fulfill({ json: { ready: true } });
    }
    if (path.endsWith("/nickname-availability")) {
      checks++;
      const name = route.request().postDataJSON().nickname.toLowerCase();
      if (name === "network")
        return route.fulfill({ status: 503, json: { error: "Try again" } });
      return route.fulfill({ json: { available: name !== "taken" } });
    }
    if (path.endsWith("/attempts")) {
      starts++;
      return route.fulfill({
        status: 409,
        json: {
          error:
            "This nickname is already used on this leaderboard. Choose another nickname or keep your result private.",
        },
      });
    }
    return route.fulfill({
      json: {
        id,
        version: id,
        title: { en: "Intelligence practice", si: "බුද්ධි පරීක්ෂණ පුහුණුව" },
        description: { en: "Original practice", si: "" },
        examinationTitle: { en: "SLAS", si: "" },
        categoryTitle: { en: "Model papers", si: "" },
        durationSeconds: 1800,
        questionCount: 50,
        maximumMarks: 100,
        mcqCount: 50,
        shortAnswerCount: 0,
        config: {
          leaderboard: true,
          showResults: true,
          allowReview: true,
          showCorrectAnswers: true,
          allowBack: true,
          allowSkip: true,
          allowJump: true,
          passPercentage: 40,
          instructions: { en: "Read all questions carefully.", si: "" },
        },
      },
    });
  });
  await page.goto(`/papers/${id}`);
  await page
    .getByRole("button", { name: "Read instructions & begin", exact: true })
    .click();
  const nickname = page.getByRole("textbox", {
    name: "Your name or nickname",
    exact: true,
  });
  await expect(nickname).toHaveAttribute("spellcheck", "false");
  await expect(page.locator(".start-rules")).not.toHaveAttribute("open", "");
  await nickname.pressSequentially("pawara", { delay: 40 });
  expect(checks).toBe(0, "Do not send a request for every keystroke");
  await expect(page.locator("#nickname-feedback")).toHaveText(
    "Available for this leaderboard.",
  );
  expect(checks).toBe(1);
  expect(guests).toBe(1);
  await nickname.fill("PAWARA");
  await expect(page.locator("#nickname-feedback")).toHaveText(
    "Available for this leaderboard.",
  );
  expect(checks).toBe(1, "Case-only edits reuse cached results");
  await page
    .getByRole("checkbox", {
      name: "I have read and agree to the examination instructions.",
      exact: true,
    })
    .check();
  const consent = page.getByRole("checkbox", {
    name: "I consent to displaying my nickname and score on the public leaderboard. (Optional)",
    exact: true,
  });
  await consent.check();
  await nickname.fill("taken");
  await expect(page.locator("#nickname-feedback")).toContainText(
    "This name is taken",
  );
  await expect(nickname).toHaveAttribute("aria-invalid", "true");
  const start = page.getByRole("button", {
    name: "Start examination",
    exact: true,
  });
  await expect(start).toBeDisabled();
  await consent.uncheck();
  await expect(start).toBeEnabled();
  await consent.check();
  await nickname.fill("pawara");
  await expect(page.locator("#nickname-feedback")).toContainText("Available");
  expect(checks).toBe(2, "Returning to a recent name uses the cache");
  await start.click();
  await expect(page.locator("#nickname-feedback")).toContainText(
    "This name is taken",
  );
  await expect(start).toBeDisabled();
  expect(starts).toBe(1);
  expect(guests).toBe(1, "Reuse the owned guest bootstrap when starting");
  await nickname.fill("newname");
  await expect(page.locator("#nickname-feedback")).toContainText("Available");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page
        .getByRole("dialog")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/nickname-start-mobile.png" });
  await nickname.fill("network");
  await expect(page.locator("#nickname-feedback")).toContainText(
    "Could not check now",
  );
  await expect(start).toBeEnabled();
  const requests = checks;
  await nickname.fill("<bad>");
  await expect(page.locator("#nickname-feedback")).toContainText(
    "Use 2–50 characters",
  );
  await expect(start).toBeDisabled();
  expect(checks).toBe(requests, "Invalid inputs are rejected locally");
});
