import { defineConfig, devices } from "@playwright/test";

const useExistingServer = process.env.PLAYWRIGHT_USE_EXISTING_SERVER === "true";
const port = useExistingServer ? 4175 : 4180;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL,
    trace: "on-first-retry"
  },
  webServer: useExistingServer
    ? undefined
    : {
        command: "npx next start -p 4180",
        env: {
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-publishable-key",
          NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1",
          NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:4180"
        },
        reuseExistingServer: false,
        timeout: 120_000,
        url: "http://127.0.0.1:4180"
      },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
