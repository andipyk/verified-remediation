import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "e2e",
  timeout: 20_000,
  fullyParallel: true,
  workers: 2,
  // Uses the installed Google Chrome, so there is no browser to download.
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  use: { baseURL: "http://localhost:4179" },
  webServer: {
    command: "npx vite --port 4179 --strictPort",
    url: "http://localhost:4179",
  },
})
