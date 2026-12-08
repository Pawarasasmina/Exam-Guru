import { test, expect } from "@playwright/test";

const text = "නියමය: අංකය ඉරට්ටේ නම් 3න් ගුණ කරන්න.\nමුල් අංකය 7 නම් අවසාන අගය කීයද?";

test("Sinhala bank cards and editor fit mobile widths and return to the saved card", async ({
  page,
}) => {
  const items = Array.from({ length: 12 }, (_, index) => ({
    _id: `question-${index}`,
    language: "si",
    tags: [],
    question: {
      id: `q-${index}`,
      type: "numerical",
      text: `${index + 1}. ${text}`,
      marks: 2,
      negativeMarks: 0,
      options: [],
      correctOptionIds: [],
      acceptedAnswers: [],
      acceptedValue: 21,
      tolerance: 0,
      maxLength: 500,
      explanation: "පිළිතුර සඳහා හේතුව",
      imageUrl: "",
    },
  }));
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: { id: "admin", name: "Test Admin", role: "super_admin" },
        },
      });
    if (route.request().method() === "PUT") {
      const item = items.find((item) => path.endsWith(`/${item._id}`));
      Object.assign(item, route.request().postDataJSON());
      return route.fulfill({ json: { item } });
    }
    return route.fulfill({
      json: { items, total: items.length, page: 1, pages: 1 },
    });
  });
  await page.goto("/admin/question-bank");
  const card = page.locator(".bank-card").nth(9);
  await expect(card).toBeVisible();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `bank overflow at ${width}`,
    ).toBe(true);
    const style = await card.locator("h2").evaluate((node) => {
      const css = getComputedStyle(node);
      return {
        spacing: parseFloat(css.wordSpacing) / parseFloat(css.fontSize),
        weight: css.fontWeight,
        whitespace: css.whiteSpace,
      };
    });
    expect(style.spacing).toBeCloseTo(0.04, 2);
    expect(style.weight).toBe("500");
    expect(style.whitespace).toBe("pre-wrap");
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await card.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/sinhala-bank-mobile.png" });
  await card.getByRole("button", { name: "Edit / preview" }).click();
  const editor = page.getByRole("textbox", { name: "Question text", exact: true });
  await expect(editor).toHaveValue(`10. ${text}`);
  await editor.fill(`10. ${text}\nඅලුත් පේළිය`);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `editor overflow at ${width}`,
    ).toBe(true);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Save to bank", exact: true }).click();
  await expect(card.locator("h2")).toContainText("අලුත් පේළිය");
  await expect(card).toBeFocused();
  const bounds = await card.boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(812);
});
