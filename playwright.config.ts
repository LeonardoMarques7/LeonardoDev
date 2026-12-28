import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// Em máquinas sem os navegadores do Playwright: PLAYWRIGHT_CHROME=/usr/bin/google-chrome
const executablePath = process.env.PLAYWRIGHT_CHROME;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry", launchOptions: { executablePath } },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "celular", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  // Testa o que vai ao ar: rode "npm run build" antes
  webServer: { command: `npm run preview -- --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: !process.env.CI },
});
