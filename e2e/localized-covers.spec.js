import { test, expect } from "@playwright/test";

test("exam and category covers save independently and switch with student language", async ({
  page,
}) => {
  const shared = "https://images.test/shared.png";
  const english = "https://images.test/english.png";
  const sinhala = "https://images.test/sinhala.png";
  const exam = {
    _id: "507f1f77bcf86cd799439011",
    title: { en: "Banking Exams", si: "බැංකු විභාග" },
    slug: "banking-exams",
    description: { en: "Practice", si: "පුහුණුව" },
    shortDescription: { en: "Practice", si: "පුහුණුව" },
    languages: ["en", "si"],
    displayOrder: 0,
    status: "published",
    coverImage: shared,
    featured: false,
  };
  const category = {
    _id: "607f1f77bcf86cd799439011",
    title: { en: "Model Papers", si: "ආදර්ශ ප්‍රශ්න පත්‍ර" },
    slug: "model-papers",
    description: exam.description,
    displayOrder: 0,
    status: "published",
    coverImage: shared,
    icon: "book",
  };
  await page.route("https://images.test/**", (route) =>
    route.fulfill({
      contentType: "image/png",
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        "base64",
      ),
    }),
  );
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: { admin: { id: exam._id, role: "super_admin", name: "Admin" } },
      });
    if (path.endsWith("/media"))
      return route.fulfill({
        json: {
          items: [
            { _id: "en", url: english, width: 800, height: 450 },
            { _id: "si", url: sinhala, width: 900, height: 600 },
          ],
          total: 2,
          page: 1,
          pages: 1,
        },
      });
    if (path.endsWith("/examinations/banking-exams"))
      return route.fulfill({ json: { examination: exam } });
    const item = path.includes("/categories") ? category : exam;
    if (route.request().method() === "PUT") {
      Object.assign(item, route.request().postDataJSON());
      return route.fulfill({ json: { item } });
    }
    return route.fulfill({
      json: { items: [item], total: 1, page: 1, pages: 1 },
    });
  });
  for (const kind of ["examinations", "categories"]) {
    await page.goto(`/admin/${kind}`);
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    for (const [label, dimensions] of [
      ["English cover image", "800 × 450"],
      ["Sinhala cover image", "900 × 600"],
    ]) {
      await page
        .getByRole("region", { name: label, exact: true })
        .getByRole("button", { name: "Choose from library" })
        .click();
      await page
        .getByRole("dialog", { name: "Choose an image" })
        .getByRole("button", { name: `Use image ${dimensions}`, exact: true })
        .click();
    }
    await page
      .getByRole("button", { name: "Save changes", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Edit content", exact: true }),
    ).not.toBeVisible();
    const item = kind === "examinations" ? exam : category;
    expect(item.coverImages).toEqual({ en: english, si: sinhala });
    expect(item.coverImage).toBe(shared);
    await page.reload();
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(
      page.getByAltText("English cover image", { exact: true }),
    ).toHaveAttribute("src", english);
    await expect(
      page.getByAltText("Sinhala cover image", { exact: true }),
    ).toHaveAttribute("src", sinhala);
  }
  for (const path of ["/", "/examinations", "/examinations/banking-exams"]) {
    await page.goto(path);
    await page.setViewportSize({ width: 390, height: 844 });
    const image = page.locator(".content-card img.uploaded-cover").first();
    await expect(image).toHaveAttribute("src", english);
    await page
      .getByRole("button", { name: "Switch language", exact: true })
      .click();
    await expect(image).toHaveAttribute("src", sinhala);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Switch language", exact: true })
      .click();
    await expect(image).toHaveAttribute("src", english);
  }
});
