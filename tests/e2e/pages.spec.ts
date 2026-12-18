import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { extraRoutes, ready, routes, watchConsole, widths } from "./helpers";

/*
 * Criteria 1, 6, 9, 10, 12: every route at every review width —
 * renders, has no console errors, no horizontal scrolling, no external
 * requests, no axe violations — and a screenshot is saved for review.
 */
for (const route of [...routes, ...extraRoutes]) {
  for (const width of widths) {
    test(`${route.name} @ ${width}px`, async ({ page }) => {
      const problems = watchConsole(page);
      const external: string[] = [];
      page.on("request", (r) => {
        const url = new URL(r.url());
        if (!["localhost", "127.0.0.1"].includes(url.hostname) && url.protocol.startsWith("http"))
          external.push(r.url());
      });

      await page.setViewportSize({ width, height: 900 });
      await page.goto(route.path);
      await ready(page);

      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.heading);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, "horizontal overflow in px").toBe(0);

      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

      await page.screenshot({ path: `screenshots/${route.name}-${width}.png`, fullPage: true });

      expect(external, "requests to external hosts").toEqual([]);
      expect(problems).toEqual([]);
    });
  }
}

test("unknown URLs show the designed 404", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await expect(page.getByRole("link", { name: "Return to the dashboard" })).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(axe.violations).toEqual([]);
});
