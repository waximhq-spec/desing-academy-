import { defineConfig, devices } from "@playwright/test";

/*
 * End-to-end tests run against the production build (`npm run build` first).
 * Uses Playwright's bundled Chromium. To use an installed Chrome instead, set
 * PLAYWRIGHT_CHROMIUM_PATH (e.g. /usr/bin/google-chrome).
 */
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    ...devices["Desktop Chrome"],
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
