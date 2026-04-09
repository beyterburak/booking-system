import { defineConfig, devices } from "@playwright/test";

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalBaseUrl ?? "http://localhost:3100";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "pnpm --filter api dev",
      url: "http://localhost:4000",
      cwd: "../..",
      reuseExistingServer: true,
      timeout: 120_000,
    },
    ...(externalBaseUrl
        ? []
      : [
          {
            command: "pnpm exec next start -p 3100",
            url: "http://localhost:3100",
            cwd: ".",
            reuseExistingServer: false,
            timeout: 120_000,
          },
        ]),
  ],
});
