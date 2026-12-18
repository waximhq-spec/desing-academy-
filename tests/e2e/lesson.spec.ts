import { expect, test } from "@playwright/test";
import { ready } from "./helpers";

const sectionOrder = [
  ["concept", "Concept"],
  ["explanation", "Explanation"],
  ["examples", "Examples"],
  ["in-practice", "In practice"],
  ["common-mistakes", "Common mistakes"],
  ["try-it", "Try it"],
  ["exercise", "Exercise"],
  ["assessment", "Check your understanding"],
  ["takeaways", "Key takeaways"],
];

test.beforeEach(async ({ page }) => {
  await page.goto("/system/lesson");
  await ready(page);
});

test("the template lesson renders the nine sections, in order, with fixed headings and anchors", async ({ page }) => {
  const found = await page
    .locator("[data-section]")
    .evaluateAll((els) => els.map((el) => [el.getAttribute("data-section"), el.querySelector("h2")?.textContent]));
  expect(found).toEqual(sectionOrder);
  for (const [key] of sectionOrder) await expect(page.locator(`section#${key}`)).toHaveCount(1);
  // Authors' headings sit below the section headings.
  await expect(page.locator("[data-section] h1")).toHaveCount(0);
});

test("is reachable from /system", async ({ page }) => {
  await page.goto("/system");
  await page.getByRole("link", { name: "See the lesson template" }).click();
  await expect(page).toHaveURL(/\/system\/lesson$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How a Lesson Is Built");
});

test("self-check works from the keyboard and reveals without scoring", async ({ page }) => {
  const first = page.locator("#assessment fieldset").first();
  await first.getByRole("radio", { name: "Seven" }).focus();
  await page.keyboard.press("ArrowDown"); // radios: arrow selects the next option
  await expect(first.getByRole("radio", { name: "Nine" })).toBeChecked();
  const reveal = first.getByRole("button", { name: "Show answer" });
  await reveal.focus();
  await page.keyboard.press("Enter");
  await expect(first.getByRole("button", { name: "Hide answer" })).toHaveAttribute("aria-expanded", "true");
  await expect(first.getByText("Your answer matches.")).toBeVisible();
  await expect(first.getByText(/same nine sections in the same order/)).toBeVisible();
  // Visual questions show their specimens as options.
  const visual = page.locator("#assessment fieldset").filter({ hasText: "Which specimen builds hierarchy" });
  await expect(visual.getByRole("radio")).toHaveCount(2);
});

test("a term shows its short definition on keyboard focus", async ({ page }) => {
  const term = page.locator("#explanation").getByText("claim type", { exact: true });
  const tip = page.locator(`#${await term.getAttribute("aria-describedby")}`);
  await expect(tip).toBeHidden();
  await term.focus();
  await expect(tip).toBeVisible();
  await expect(tip).toContainText("how certain a design statement is");
});

test("comparisons are labelled in words and specimens are captioned", async ({ page }) => {
  const examples = page.locator("#examples");
  await expect(examples.getByText("Weaker", { exact: true })).toHaveCount(2);
  await expect(examples.getByText("Stronger", { exact: true })).toHaveCount(2);
  await expect(examples.locator("figcaption")).toHaveCount(4);
});

test("lesson text keeps the reading measure at desktop width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/system/lesson");
  await ready(page);
  const cpl = await page
    .locator("#concept p")
    .first()
    .evaluate((p) => {
      const s = getComputedStyle(p);
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      return Math.round(p.clientWidth / (ctx.measureText("abcdefghijklmnopqrstuvwxyz").width / 26));
    });
  expect(cpl).toBeGreaterThanOrEqual(60);
  expect(cpl).toBeLessThanOrEqual(72);
});
