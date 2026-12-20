import { defineConfig, devices } from "@playwright/test";

// 3100 para não colidir com outros servidores locais na porta 3000.
const PORT = 3100;

// Relógio do servidor nos testes: meio-dia em São Paulo, num dia em que a casa abre (não segunda).
const today = new Date(Date.now() - 3 * 3_600_000);
if (today.getUTCDay() === 1) today.setUTCDate(today.getUTCDate() + 1);
const FAKE_NOW = `${today.toISOString().slice(0, 10)}T15:00:00Z`;

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "on-first-retry",
  },
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      ENABLE_DESIGN_PAGE: "1",
      BETTER_AUTH_URL: `http://localhost:${PORT}`,
      ALLOW_FAKE_NOW: "1",
      FAKE_NOW,
    },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
});
