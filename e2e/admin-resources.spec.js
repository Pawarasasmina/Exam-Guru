import { test, expect } from "@playwright/test";
test("supporting administration screens load real API shapes and expose useful empty states", async ({
  page,
}) => {
  let bank = [];
  let settings = {
    value: { contactEmail: "", about: "", privacy: "", terms: "" },
    revision: 0,
  };
  await page.route("**/api/v1/admin/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: {
            id: "507f1f77bcf86cd799439011",
            name: "Test Admin",
            role: "super_admin",
          },
        },
      });
    if (path.endsWith("/question-bank")) {
      if (route.request().method() === "POST") {
        bank = [
          {
            _id: "607f1f77bcf86cd799439011",
            ...route.request().postDataJSON(),
          },
        ];
        return route.fulfill({ status: 201, json: { item: bank[0] } });
      }
      return route.fulfill({
        json: {
          items: bank,
          total: bank.length,
          page: 1,
          pages: bank.length ? 1 : 0,
        },
      });
    }
    if (path.endsWith("/analytics"))
      return route.fulfill({
        json: {
          attempts: 0,
          active: 0,
          finalized: 0,
          averagePercentage: 0,
          completionRate: 0,
          papers: 12,
          trend: [],
        },
      });
    if (path.endsWith("/settings")) {
      if (route.request().method() === "PUT")
        settings = {
          ...route.request().postDataJSON(),
          revision: settings.revision + 1,
        };
      return route.fulfill({ json: settings });
    }
    return route.fulfill({
      json: { items: [], total: 0, pages: 0, uploadConfigured: false },
    });
  });
  await page.goto("/admin/question-bank");
  await page.getByRole("button", { name: "New bank question" }).click();
  await page
    .getByLabel("Question text", { exact: true })
    .fill("Original reusable question");
  await page.getByRole("button", { name: "Save to bank", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "Original reusable question",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .locator(".workspace-sidebar")
    .getByRole("link", { name: "Analytics", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "No attempts in this period" }),
  ).toBeVisible();
  await page
    .locator(".workspace-sidebar")
    .getByRole("link", { name: "Media library", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Upload image" }),
  ).toBeDisabled();
  await expect(
    page.getByText(/Set the three Cloudinary variables/),
  ).toBeVisible();
  await page
    .locator(".workspace-sidebar")
    .getByRole("link", { name: "Platform settings", exact: true })
    .click();
  await page.getByLabel("Public contact email").fill("contact@example.com");
  await page
    .getByRole("button", { name: "Save settings", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Platform settings saved.",
  );
  expect(settings.value.contactEmail).toBe("contact@example.com");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
