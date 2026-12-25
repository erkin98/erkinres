import { defineConfig } from "@playwright/test"

const url = "http://localhost:4173"

/** Browser tests against the finished build: run `pnpm build` first. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // No retries: a test that fails now and then has found something.
  retries: 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: url, viewport: { width: 1280, height: 720 }, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    // Safari's engine.
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: { command: "pnpm start --port 4173", url, reuseExistingServer: false },
})
