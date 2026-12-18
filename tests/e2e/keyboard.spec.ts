import { expect, test } from "@playwright/test";
import { ready } from "./helpers";

// Criterion 11: keyboard operable, visible focus, dialog focus handling.
test("skip link is the first stop and moves focus to the main content", async ({ page }) => {
  await page.goto("/system");
  await ready(page);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  const box = await skip.boundingBox();
  expect(box!.y, "skip link visible when focused").toBeGreaterThanOrEqual(0);
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("focus is always visible: a 2px accent outline", async ({ page }) => {
  await page.goto("/settings");
  await ready(page);
  const button = page.getByRole("button", { name: "Export backup" });
  await button.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  const outline = await button.evaluate((el) => {
    const s = getComputedStyle(el);
    return { width: s.outlineWidth, style: s.outlineStyle, color: s.outlineColor };
  });
  expect(outline).toEqual({ width: "2px", style: "solid", color: "rgb(193, 63, 36)" });
});

test("every interactive element reached by Tab has a visible focus indicator", async ({ page }) => {
  await page.goto("/system");
  await ready(page);
  const missing: string[] = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const peer = el.matches("input[type=radio]") ? getComputedStyle(el.nextElementSibling as Element) : null;
      const visible = (st: CSSStyleDeclaration | null) =>
        !!st && st.outlineStyle !== "none" && parseFloat(st.outlineWidth) >= 2;
      return { name: `${el.tagName} ${el.textContent?.trim().slice(0, 30) ?? ""}`, ok: visible(s) || visible(peer) };
    });
    if (info && !info.ok) missing.push(info.name);
  }
  expect(missing).toEqual([]);
});

test("dialog: opens with focus inside, Escape closes it, focus returns", async ({ page }) => {
  await page.goto("/system#components");
  await ready(page);
  const opener = page.getByRole("button", { name: "Open example dialog" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Reset this lab?" });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  // Focus stays in the dialog while tabbing.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    const inside = await dialog.evaluate(
      (d) => d.contains(document.activeElement) || document.activeElement === document.body,
    );
    expect(inside).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("tabs and segmented control work with arrow keys", async ({ page }) => {
  await page.goto("/system#components");
  await ready(page);
  const concept = page.getByRole("tab", { name: "Concept" });
  await concept.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Example" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "Example" })).toHaveAttribute("aria-selected", "true");

  const group = page.getByRole("group", { name: "Alignment", exact: true });
  await group.getByRole("radio", { name: "Flush left" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { name: "Centred" })).toBeChecked();
});

// Criterion 13
test("reduced motion disables transitions", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/system");
  await ready(page);
  const duration = await page
    .getByRole("button", { name: "Export backup" })
    .count()
    .then(async () =>
      page
        .getByRole("button", { name: "Open example dialog" })
        .evaluate((el) => getComputedStyle(el).transitionDuration),
    );
  expect(duration.split(",").every((d) => parseFloat(d) === 0)).toBe(true);
  await context.close();

  const normal = await browser.newPage();
  await normal.goto("/system");
  const normalDuration = await normal
    .getByRole("button", { name: "Open example dialog" })
    .evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(normalDuration)).toBeGreaterThan(0);
  await normal.close();
});
