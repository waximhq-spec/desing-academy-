import { expect, test } from "@playwright/test";
import { ready, routes } from "./helpers";

// Criterion 9: every area reachable from navigation, current area indicated.
test("desktop: every area is reachable and the current one is marked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const route of routes) {
    const nav = page.getByRole("navigation", {
      name: route.path === "/system" || route.path === "/settings" ? "Utilities" : "Sections",
    });
    const label =
      ({ "/": "Dashboard", "/system": "System" } as Record<string, string>)[route.path] ??
      route.name[0]!.toUpperCase() + route.name.slice(1);
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${route.path === "/" ? "/$" : route.path}$`));
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.locator('[aria-current="page"]:visible')).toHaveCount(1);
  }
});

test("mobile: the menu lists every area, closes on Escape and after navigating", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await ready(page);
  const menuButton = page.getByRole("button", { name: "Menu" });
  await menuButton.click();
  const menu = page.getByRole("navigation", { name: "Menu" });
  await expect(menu.getByRole("link")).toHaveCount(routes.length);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await menuButton.click();
  await menu.getByRole("link", { name: "Labs" }).click();
  await expect(page).toHaveURL(/\/labs$/);
  await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: /Labs/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
