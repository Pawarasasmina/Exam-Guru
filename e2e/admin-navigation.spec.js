import { test, expect } from "@playwright/test";
const exam = {
  _id: "507f1f77bcf86cd799439011",
  title: { en: "Banking Exams", si: "බැංකු විභාග" },
  slug: "banking-exams",
  description: { en: "Banking practice", si: "" },
  shortDescription: { en: "Prepare for banking exams", si: "" },
  status: "published",
  languages: ["en"],
  featured: false,
  coverImage: "",
  displayOrder: 0,
};
const category = {
  _id: "607f1f77bcf86cd799439011",
  title: { en: "Model Papers", si: "" },
  slug: "model-papers",
  description: { en: "Original practice papers", si: "" },
  examination: exam._id,
  status: "published",
  coverImage: "",
  icon: "book",
  displayOrder: 0,
};
async function fixture(page, role = "super_admin") {
  const papers = [];
  await page.route("**/api/v1/admin/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: {
            id: exam._id,
            name: "Test Admin",
            role,
            email: "test@example.com",
          },
        },
      });
    if (path.endsWith("/papers") && route.request().method() === "POST") {
      papers.push({
        _id: "707f1f77bcf86cd799439011",
        ...route.request().postDataJSON(),
      });
      return route.fulfill({ status: 201, json: { item: papers.at(-1) } });
    }
    const items = path.endsWith("/examinations")
      ? [exam]
      : path.endsWith("/categories")
        ? [category]
        : papers;
    return route.fulfill({
      json: {
        items,
        total: items.length,
        page: 1,
        pages: items.length ? 1 : 0,
      },
    });
  });
  return papers;
}
test("admin sidebar separates pages and creates a paper under its exam type and category", async ({
  page,
}) => {
  const papers = await fixture(page);
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  const nav = page.locator(".workspace-sidebar nav");
  await nav.getByRole("link", { name: "Exam types", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/exam-types$/);
  await expect(
    page.getByRole("heading", { name: "Exam types", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Banking Exams", { exact: true })).toBeVisible();
  await page
    .getByRole("table")
    .getByRole("link", { name: "Paper categories", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/categories\?examination=/);
  await nav
    .getByRole("link", { name: "Examination papers", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Create paper draft", exact: true })
    .first()
    .click();
  await page.getByLabel("Exam type", { exact: true }).selectOption(exam._id);
  await page
    .getByLabel("Paper category", { exact: true })
    .selectOption(category._id);
  await expect(page.getByLabel("Exam type", { exact: true })).toHaveValue(
    exam._id,
  );
  await expect(page.getByLabel("Paper category", { exact: true })).toHaveValue(
    category._id,
  );
  await page
    .getByRole("group", { name: "Title", exact: true })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("Banking aptitude 01");
  await page.getByLabel("URL slug").fill("banking-aptitude-01");
  await page
    .getByRole("group", { name: "Description", exact: true })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("Original aptitude practice");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Changes saved successfully.",
  );
  expect(papers).toHaveLength(1);
  expect(papers[0]).toMatchObject({
    examination: exam._id,
    category: category._id,
    durationMinutes: 60,
    status: "draft",
  });
  await expect(
    page.getByText("Banking aptitude 01", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Examination papers", exact: true }),
  ).toBeVisible();
});
test("mobile navigation traps focus, closes after navigation, and fits narrow screens", async ({
  page,
}) => {
  await fixture(page);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/admin");
  await page.getByRole("button", { name: "Open admin navigation" }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press("Tab");
    expect(
      await drawer.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await drawer
    .getByRole("link", { name: "Paper categories", exact: true })
    .click();
  await expect(drawer).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Paper categories", exact: true }),
  ).toBeVisible();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `overflow at ${width}`,
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(
    page.getByRole("heading", { name: "ප්‍රශ්න පත්‍ර කාණ්ඩ", exact: true }),
  ).toBeVisible();
});
test("question editors do not receive content-management navigation or pages", async ({
  page,
}) => {
  await fixture(page, "question_editor");
  await page.goto("/admin");
  await expect(
    page
      .locator(".workspace-sidebar nav")
      .getByRole("link", { name: "Exam types", exact: true }),
  ).toHaveCount(0);
  await page.goto("/admin/papers");
  await expect(page.getByRole("alert")).toContainText(
    "You do not have permission",
  );
});
