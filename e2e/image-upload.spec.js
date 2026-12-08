import { test, expect } from "@playwright/test";

async function imageFile(page, width = 800, height = 600) {
  const data = await page.evaluate(
    ({ width, height }) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.fillStyle = "#2458c5";
      context.fillRect(0, 0, width, height);
      context.fillStyle = "#e97845";
      context.fillRect(0, height / 2, width, height / 2);
      return canvas.toDataURL("image/png").split(",")[1];
    },
    { width, height },
  );
  return {
    name: "device-photo.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  };
}

test("cover device upload supports crop, retry, cancellation and mobile layout", async ({
  page,
}) => {
  const exam = {
    _id: "507f1f77bcf86cd799439011",
    title: { en: "Banking Exams", si: "" },
    slug: "banking-exams",
    description: { en: "Practice", si: "" },
    shortDescription: { en: "Practice", si: "" },
    status: "draft",
    languages: ["en"],
    featured: false,
    coverImage: "https://example.com/old.png",
    displayOrder: 0,
  };
  let uploads = 0;
  let saved;
  await page.route("https://example.com/**", (route) => route.abort());
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: { admin: { id: exam._id, name: "Admin", role: "super_admin" } },
      });
    if (path.endsWith("/media") && route.request().method() === "POST") {
      uploads++;
      if (uploads === 1)
        return route.fulfill({
          status: 502,
          json: { error: "Image storage is unavailable. Try again." },
        });
      const body = route.request().postDataBuffer();
      const start = body.indexOf(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      );
      expect(start).toBeGreaterThan(0);
      expect(body.readUInt32BE(start + 16)).toBe(800);
      expect(body.readUInt32BE(start + 20)).toBe(450);
      return route.fulfill({
        status: 201,
        json: { item: { url: "https://example.com/new.png" } },
      });
    }
    if (route.request().method() === "PUT") {
      saved = route.request().postDataJSON();
      return route.fulfill({ json: { item: { ...exam, ...saved } } });
    }
    return route.fulfill({
      json: { items: [exam], page: 1, total: 1, pages: 1 },
    });
  });
  await page.goto("/admin/examinations");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const file = page.getByLabel("Cover image — choose from device", {
    exact: true,
  });
  await file.setInputFiles({
    name: "bad.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg/>"),
  });
  await expect(page.getByRole("alert")).toContainText("Choose a PNG");
  const image = await imageFile(page);
  await file.setInputFiles(image);
  let crop = page.getByRole("dialog", { name: "Crop image" });
  await expect(crop).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await crop.boundingBox();
    expect(box.width).toBeLessThanOrEqual(width);
    expect(
      await crop.evaluate((node) => node.scrollWidth <= node.clientWidth),
    ).toBe(true);
  }
  await crop.getByRole("button", { name: "Cancel", exact: true }).click();
  expect(uploads).toBe(0);
  await expect(page.getByAltText("Cover image")).toHaveAttribute(
    "src",
    exam.coverImage,
  );
  await file.setInputFiles(image);
  crop = page.getByRole("dialog", { name: "Crop image" });
  await crop.getByLabel("Vertical position", { exact: true }).fill("100");
  await crop
    .getByRole("button", { name: "Crop & upload", exact: true })
    .click();
  await expect(crop.getByRole("alert")).toContainText(
    "Image storage is unavailable",
  );
  await expect(page.getByAltText("Cover image")).toHaveAttribute(
    "src",
    exam.coverImage,
  );
  expect(saved).toBeUndefined();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/image-crop-mobile.png" });
  await crop
    .getByRole("button", { name: "Crop & upload", exact: true })
    .click();
  await expect(crop).not.toBeVisible();
  await expect(page.getByAltText("Cover image")).toHaveAttribute(
    "src",
    "https://example.com/new.png",
  );
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect
    .poll(() => saved?.coverImage)
    .toBe("https://example.com/new.png");
});

test("bank question and option images upload from device without cropping diagrams by default", async ({
  page,
}) => {
  const dimensions = [];
  await page.route("https://example.com/**", (route) => route.abort());
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        json: {
          admin: { id: "editor", name: "Editor", role: "question_editor" },
        },
      });
    if (path.endsWith("/media") && route.request().method() === "POST") {
      const data = route.request().postDataBuffer();
      const start = data.indexOf(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      );
      dimensions.push([
        data.readUInt32BE(start + 16),
        data.readUInt32BE(start + 20),
      ]);
      return route.fulfill({
        status: 201,
        json: {
          item: { url: `https://example.com/image-${dimensions.length}.png` },
        },
      });
    }
    if (path.endsWith("/media"))
      return route.fulfill({
        json: {
          items: [
            {
              _id: "library-image",
              url: "https://example.com/library.png",
              width: 600,
              height: 900,
            },
          ],
          page: 1,
          pages: 1,
          total: 1,
        },
      });
    return route.fulfill({ json: { items: [], total: 0, pages: 0 } });
  });
  await page.goto("/admin/question-bank");
  await page.getByRole("button", { name: "New bank question" }).click();
  const file = await imageFile(page, 600, 900);
  for (const label of ["Question image (optional)", "Option 1 image"]) {
    await page
      .getByLabel(`${label} — choose from device`, { exact: true })
      .setInputFiles(file);
    const dialog = page.getByRole("dialog", { name: "Crop image" });
    await expect(
      dialog.getByRole("combobox", { name: "Image shape", exact: true }),
    ).toHaveValue("original");
    await dialog
      .getByRole("button", { name: "Crop & upload", exact: true })
      .click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByAltText(label, { exact: true })).toBeAttached();
  }
  expect(dimensions).toEqual([
    [600, 900],
    [600, 900],
  ]);
  const option = page.getByRole("region", {
    name: "Option 2 image",
    exact: true,
  });
  // The field is a named section; select an existing asset without another upload.
  await option.getByRole("button", { name: "Choose from library" }).click();
  const library = page.getByRole("dialog", {
    name: "Choose an image",
    exact: true,
  });
  await library.getByRole("button", { name: "Use image 600 × 900" }).click();
  await expect(
    page.getByAltText("Option 2 image", { exact: true }),
  ).toHaveAttribute("src", "https://example.com/library.png");
  expect(dimensions).toHaveLength(2);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
