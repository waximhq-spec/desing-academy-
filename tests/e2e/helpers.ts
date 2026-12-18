import type { Page } from "@playwright/test";

export const routes = [
  { path: "/", name: "dashboard", heading: /Learn why professional design works/ },
  { path: "/learn", name: "learn", heading: "Curriculum" },
  { path: "/labs", name: "labs", heading: "Laboratories" },
  { path: "/professor", name: "professor", heading: "The Professor" },
  { path: "/studio", name: "studio", heading: "Studio" },
  { path: "/progress", name: "progress", heading: "Progress" },
  { path: "/reference", name: "reference", heading: "Reference" },
  { path: "/settings", name: "settings", heading: "Settings" },
  { path: "/system", name: "system", heading: "The design system" },
] as const;

/** Pages that exist but are not in the main navigation. */
export const extraRoutes = [
  { path: "/system/lesson", name: "lesson-template", heading: "How a Lesson Is Built" },
] as const;

export const widths = [360, 768, 1024, 1440] as const;

/** Collects console errors/warnings, page errors and failed requests. */
export function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("/does-not-exist")) problems.push(`HTTP ${r.status()} ${r.url()}`);
  });
  return problems;
}

export async function ready(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}
