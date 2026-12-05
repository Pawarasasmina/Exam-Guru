import { test, expect } from "@playwright/test";
test("homepage fits the requested device widths and switches language", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Make your next exam",
  );
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `horizontal overflow at ${width}px`,
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "si");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "අද පුහුණුව.",
  );
  await page.setViewportSize({ width: 320, height: 900 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("discovery shows a recoverable API error, never fictional content", async ({
  page,
}) => {
  await page.route("**/api/v1/examinations*", (route) => route.abort());
  await page.goto("/examinations");
  await expect(page.getByRole("alert")).toHaveText(
    "Unable to connect. Please try again.",
  );
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});
test("unauthenticated administration redirects and provides an accessible login form", async ({
  page,
}) => {
  // HTTP fixtures test browser behavior only; they do not represent database verification.
  await page.route("**/api/v1/admin/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: '{"error":"Please sign in"}',
    }),
  );
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});
