import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { ready } from "./helpers";

// Criteria 15–17: settings only in localStorage, backup export/import, persistence.
test("settings live only in localStorage; IndexedDB holds no settings", async ({ page }) => {
  await page.goto("/settings");
  await ready(page);
  await page.getByRole("group", { name: "Show the system overlay" }).getByText("On", { exact: true }).click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("da.settings") ?? "null"));
  expect(stored).toMatchObject({ schemaVersion: 1, showSystemOverlay: true });
  const stores = await page.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        const req = indexedDB.open("design-academy");
        req.onsuccess = () => {
          resolve(Array.from(req.result.objectStoreNames));
          req.result.close();
        };
        req.onerror = () => resolve(["<error>"]);
      }),
  );
  expect(stores).toEqual([]);
});

test("export, change, then import restores settings; invalid files change nothing", async ({ page }, testInfo) => {
  await page.goto("/settings");
  await ready(page);
  await expect(page.getByTestId("last-backup")).toHaveText("Never");

  // Export with the overlay off.
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export backup" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^design-academy-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = testInfo.outputPath("backup.json");
  await download.saveAs(file);
  const json = JSON.parse(readFileSync(file, "utf8"));
  expect(json).toMatchObject({
    format: "design-academy-backup",
    version: 1,
    settings: { showSystemOverlay: false },
    collections: {},
  });
  await expect(page.getByTestId("last-backup")).not.toHaveText("Never");
  await expect(page.getByRole("status").filter({ hasText: "Backup exported." })).toBeVisible();

  // Change a setting.
  await page.getByRole("group", { name: "Show the system overlay" }).getByText("On", { exact: true }).click();
  await expect(page.getByTestId("system-overlay")).toBeVisible();

  // An invalid file is rejected and changes nothing.
  await page
    .getByTestId("backup-file-input")
    .setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{nope") });
  await expect(page.getByRole("alert").filter({ hasText: "not valid JSON" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("system-overlay")).toBeVisible();

  // The real backup asks for confirmation, then restores.
  await page
    .getByTestId("backup-file-input")
    .setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: readFileSync(file) });
  const dialog = page.getByRole("dialog", { name: "Replace data from this backup?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Replace and import" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("system-overlay")).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "Off", exact: true })).toBeChecked();
  await expect(page.getByRole("status").filter({ hasText: "Backup imported." })).toBeVisible();
});

test("persistent storage is requested and the result is shown", async ({ page }) => {
  await page.goto("/settings");
  await ready(page);
  await expect(page.getByTestId("persistence")).not.toContainText("Checking");
  await expect(page.getByTestId("persistence")).toContainText(/Granted|Not granted|Not available/);
});
