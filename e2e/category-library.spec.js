import { test, expect } from "@playwright/test";
test("shared category library preserves the first exam and supports independent assignments", async ({
  page,
}) => {
  const ids = ["507f1f77bcf86cd799439011", "607f1f77bcf86cd799439011"];
  const exams = ids.map((_id, index) => ({
    _id,
    title: { en: `Exam type ${index ? "B" : "A"}`, si: "" },
    status: "published",
  }));
  const categories = ["Past Papers", "Guessing Papers"].map((name, index) => ({
    _id: `${index + 7}07f1f77bcf86cd799439011`,
    title: { en: name, si: "" },
    slug: name.toLowerCase().replace(" ", "-"),
    description: { en: "Reusable category", si: "" },
    status: "published",
    displayOrder: 0,
    coverImage: "",
    icon: "book",
  }));
  const assignments = {
    [ids[0]]: { categoryIds: [categories[0]._id], revision: 0 },
    [ids[1]]: { categoryIds: [], revision: 0 },
  };
  await page.route("**/api/v1/admin/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: { id: ids[0], name: "Test Admin", role: "super_admin" },
        },
      });
    if (url.pathname.endsWith("/category-assignments")) {
      const id = url.pathname.split("/").at(-2);
      if (route.request().method() === "PUT") {
        const body = route.request().postDataJSON();
        assignments[id] = {
          categoryIds: body.categoryIds,
          revision: body.revision + 1,
        };
      }
      return route.fulfill({ json: assignments[id] });
    }
    if (
      url.pathname.endsWith("/categories") &&
      route.request().method() === "POST"
    ) {
      const item = {
        _id: "907f1f77bcf86cd799439011",
        ...route.request().postDataJSON(),
      };
      expect(item).not.toHaveProperty("examination");
      categories.push(item);
      return route.fulfill({ status: 201, json: { item } });
    }
    if (route.request().method() === "DELETE") {
      const id = url.pathname.split("/").at(-1);
      if (id === categories[0]._id)
        return route.fulfill({
          status: 409,
          json: {
            error:
              "This category contains examination papers and cannot be deleted. Archive it instead.",
          },
        });
      const index = categories.findIndex((item) => item._id === id);
      if (index >= 0) categories.splice(index, 1);
      return route.fulfill({ status: 204 });
    }
    const items = url.pathname.endsWith("/examinations") ? exams : categories;
    return route.fulfill({
      json: { items, total: items.length, pages: 1, page: 1 },
    });
  });
  await page.goto("/admin/categories");
  await expect(
    page.getByRole("heading", { name: "Assign categories to exam types" }),
  ).toBeVisible();
  const past = page.getByRole("checkbox", { name: /Past Papers/ });
  await expect(past).toBeChecked();
  await page.getByRole("button", { name: "Exam type B", exact: true }).click();
  await expect(past).not.toBeChecked();
  await past.check();
  await page.getByRole("checkbox", { name: /Guessing Papers/ }).check();
  await page.getByRole("button", { name: "Save assignments" }).click();
  await expect(
    page.getByText("Category assignments saved.", { exact: true }),
  ).toBeVisible();
  expect(assignments[ids[1]].categoryIds).toHaveLength(2);
  expect(assignments[ids[0]].categoryIds).toEqual([categories[0]._id]);
  await page.getByRole("button", { name: "Exam type A", exact: true }).click();
  await expect(past).toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: /Guessing Papers/ }),
  ).not.toBeChecked();
  await page
    .getByRole("button", { name: "Create paper category", exact: true })
    .click();
  await expect(page.getByLabel("Exam type", { exact: true })).toHaveCount(0);
  await page
    .getByRole("group", { name: "Title", exact: true })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("Model Papers");
  await page.getByLabel("URL slug").fill("model-papers");
  await page
    .getByRole("group", { name: "Description", exact: true })
    .getByRole("textbox", { name: "English", exact: true })
    .fill("New shared model category");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: /Model Papers/ }),
  ).toBeVisible();
  await page.reload();
  await expect(past).toBeChecked();
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}`,
    ).toBe(true);
  }
  await page
    .getByRole("button", { name: "Delete Past Papers", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Delete paper category?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  expect(categories).toHaveLength(3);
  await page
    .getByRole("button", { name: "Delete Past Papers", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Delete category", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText(
    "contains examination papers",
  );
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await page
    .getByRole("button", { name: "Delete Model Papers", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Delete category", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByText("Category deleted.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("checkbox", { name: /Model Papers/ }),
  ).toHaveCount(0);
  expect(categories).toHaveLength(2);
});
