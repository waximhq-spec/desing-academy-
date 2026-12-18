import { expect, test } from "@playwright/test";
import { ready } from "./helpers";

// Criteria 6, 7, 8, 14 and the overlay.
test("/system shows all eight sections", async ({ page }) => {
  await page.goto("/system");
  for (const title of [
    "Principles",
    "Typography",
    "Colour",
    "Spacing",
    "Grid",
    "Components",
    "Motion",
    "Accessibility",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name: title, exact: true })).toBeVisible();
  }
  for (const component of [
    "Button",
    "Link",
    "Field and input",
    "Slider",
    "Segmented control",
    "Tag",
    "Callout",
    "Tabs",
    "Dialog",
    "Toast",
    "Skeleton",
    "Rule",
  ]) {
    await expect(page.getByRole("heading", { level: 3, name: component, exact: true })).toBeVisible();
  }
  for (const state of ["default", "hover", "focus", "active", "disabled"]) {
    await expect(page.locator("#components").getByText(state, { exact: true }).first()).toBeVisible();
  }
});

for (const width of [1024, 1440]) {
  test(`body text measure is 60–72 characters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/system");
    await ready(page);
    const readout = page.getByTestId("measure-readout");
    await expect(readout).toHaveAttribute("data-cpl", /\d+/);
    const cpl = Number(await readout.getAttribute("data-cpl"));
    expect(cpl).toBeGreaterThanOrEqual(60);
    expect(cpl).toBeLessThanOrEqual(72);
  });
}

test("fonts load from local files, preloaded, with no external requests", async ({ page }) => {
  const fontRequests: string[] = [];
  page.on("request", (r) => r.resourceType() === "font" && fontRequests.push(r.url()));
  await page.goto("/system");
  await ready(page);
  expect(fontRequests.length).toBeGreaterThanOrEqual(2);
  for (const url of fontRequests) expect(new URL(url).hostname).toBe("localhost");
  expect(await page.locator('link[rel="preload"][as="font"]').count()).toBeGreaterThanOrEqual(2);
  const loaded = await page.evaluate(() =>
    Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family),
  );
  expect(loaded.join(" ")).toMatch(/newsreader/i);
  expect(loaded.join(" ")).toMatch(/instrument/i);
});

test("colours on /system are read from the live stylesheet and all pass", async ({ page }) => {
  await page.goto("/system");
  await ready(page);
  await expect(page.getByTestId("hex-accent")).toHaveText("#C13F24");
  await expect(page.getByTestId("hex-rule-strong")).toHaveText("#86817A");
  await expect(page.locator("#colour").getByText(/^Fail/)).toHaveCount(0);
});

const gridAt = { 360: 4, 768: 8, 1024: 12, 1440: 12 } as const;

for (const [width, columns] of Object.entries(gridAt)) {
  test(`overlay shows ${columns} columns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width: Number(width), height: 900 });
    await page.goto("/learn");
    await ready(page);
    await page.keyboard.press("Shift+G");
    const overlay = page.getByTestId("system-overlay");
    await expect(overlay).toBeVisible();
    const visible = await overlay
      .locator(".page-grid > div")
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length);
    expect(visible).toBe(columns);
    await expect(page.getByText(new RegExp(`^${columns} columns`))).toBeVisible();
  });
}

test("overlay toggles by button and shortcut, and survives a reload", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await ready(page);
  const overlay = page.getByTestId("system-overlay");
  await expect(overlay).toHaveCount(0);

  await page.getByRole("button", { name: "Grid" }).click();
  await expect(overlay).toBeVisible();
  await page.reload();
  await ready(page);
  await expect(page.getByTestId("system-overlay")).toBeVisible();
  await expect(page.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("Shift+G");
  await expect(page.getByTestId("system-overlay")).toHaveCount(0);

  // The shortcut is ignored while typing.
  await page.goto("/system#components");
  await ready(page);
  await page.getByPlaceholder("e.g. Leading and line height").fill("G");
  await page.keyboard.press("Shift+G");
  await expect(page.getByTestId("system-overlay")).toHaveCount(0);
});
