import { test, expect } from "@playwright/test";

test("mobile browsing uses a compact header, accessible menu and short choice cards", async ({
  page,
}) => {
  const exam = {
    _id: "507f1f77bcf86cd799439011",
    slug: "banking-exams",
    title: { en: "Banking Examinations", si: "බැංකු විභාග" },
    description: {
      en: "Prepare for banking recruitment examinations with past papers, model papers and general banking knowledge questions.",
      si: "බැංකු විභාග සඳහා පුහුණු වන්න.",
    },
    shortDescription: {
      en: "Prepare for banking recruitment examinations with past papers and model papers.",
      si: "ආදර්ශ ප්‍රශ්න පත්‍ර සමඟ පුහුණු වන්න.",
    },
  };
  const category = {
    _id: "607f1f77bcf86cd799439011",
    title: { en: "Model Papers", si: "ආදර්ශ ප්‍රශ්න පත්‍ර" },
    description: exam.description,
  };
  const paper = {
    id: "707f1f77bcf86cd799439011",
    language: "si",
    title: { en: "Banking Model Paper 1", si: "බැංකු ආදර්ශ ප්‍රශ්න පත්‍රය 1" },
    categoryTitle: category.title,
    description: exam.description,
    durationSeconds: 1800,
    questionCount: 50,
    maximumMarks: 100,
  };
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/examinations/banking-exams"))
      return route.fulfill({ json: { examination: exam } });
    const source = path.endsWith("/papers")
      ? paper
      : path.endsWith("/categories")
        ? category
        : exam;
    const items = [
      source,
      {
        ...source,
        _id: "807f1f77bcf86cd799439011",
        id: "807f1f77bcf86cd799439011",
        title: {
          en: path.endsWith("/papers")
            ? "Banking Model Paper 2"
            : "More practice",
          si: "තවත් පුහුණුව",
        },
      },
      {
        ...source,
        _id: "907f1f77bcf86cd799439011",
        id: "907f1f77bcf86cd799439011",
        title: { en: "Additional practice", si: "අමතර පුහුණුව" },
      },
    ];
    return route.fulfill({ json: { items, total: 3, page: 1, pages: 1 } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/examinations");
  const menuButton = page.getByRole("button", {
    name: "Open menu",
    exact: true,
  });
  await expect(menuButton).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main navigation", exact: true }),
  ).not.toBeVisible();
  expect(
    (await page.locator(".header").boundingBox()).height,
  ).toBeLessThanOrEqual(80);
  await menuButton.click();
  const menu = page.getByRole("dialog", { name: "Menu", exact: true });
  await expect(menu).toBeVisible();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Shift+Tab");
  expect(
    await menu.evaluate((node) => node.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(menu).not.toBeVisible();
  await expect(menuButton).toBeFocused();
  await menuButton.click();
  await menu.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).not.toBeVisible();
  await page.goto("/examinations");
  for (const path of [
    "/examinations",
    "/examinations/banking-exams",
    `/examinations/banking-exams/categories/${category._id}`,
  ]) {
    await page.goto(path);
    const cards = page.locator(".browse-page .content-card");
    await expect(cards).toHaveCount(3);
    for (const width of [320, 375, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${path} overflow at ${width}`,
      ).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    if (path.includes("/categories/")) {
      expect((await cards.first().boundingBox()).height).toBeLessThan(250);
    } else {
      const media = cards.first().locator(":scope > img, :scope > .card-cover");
      const bounds = await media.boundingBox();
      expect(bounds.width).toBeGreaterThan(130);
      expect(bounds.width / bounds.height).toBeCloseTo(4 / 3, 1);
      const first = await cards.first().boundingBox();
      const second = await cards.nth(1).boundingBox();
      expect(Math.abs(first.y - second.y)).toBeLessThan(2);
      expect(second.x).toBeGreaterThan(first.x + first.width);
      const third = await cards.nth(2).boundingBox();
      expect(Math.abs(third.x - first.x)).toBeLessThan(2);
      expect(third.y).toBeGreaterThan(first.y + first.height);
    }
    await expect(cards.nth(1)).toBeInViewport();
    await page.screenshot({
      path: `test-results/mobile-browse-${path.includes("categories") ? "papers" : path.endsWith("banking-exams") ? "categories" : "types"}.png`,
    });
  }
  await page
    .getByRole("button", { name: "Switch language", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "මෙනුව විවෘත කරන්න", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator(".public-menu-button").click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".public-mobile-menu")).not.toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main navigation", exact: true }),
  ).toBeVisible();
});
