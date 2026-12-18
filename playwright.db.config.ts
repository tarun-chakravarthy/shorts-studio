import { defineConfig, devices } from "@playwright/test";

// Same app, with a real (in-memory) database, so saving is tested end to end.
const PORT = Number(process.env.DB_PORT ?? 3101);
export const TEST_PASSWORD = "test-password";
export const TEST_API_KEY = "test-api-key";

export default defineConfig({
  testDir: "./tests/db",
  workers: 1, // one shared database, tests run in order
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    httpCredentials: { username: "mr.t", password: TEST_PASSWORD },
    trace: "retain-on-failure",
    ...(process.env.PW_CHROME_PATH ? { launchOptions: { executablePath: process.env.PW_CHROME_PATH } } : {}),
  },
  projects: [{ name: "db", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Build with no database (the in-memory one only exists in the running server), then start with it.
    command: `DATABASE_URL= npm run build && npx next start -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { DATABASE_URL: "pglite://memory", APP_PASSWORD: TEST_PASSWORD, API_KEY: TEST_API_KEY, GOOGLE_REFRESH_TOKEN: "", IG_ACCESS_TOKEN: "" },
  },
});
