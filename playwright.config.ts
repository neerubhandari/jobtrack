import { defineConfig, devices } from "@playwright/test";

import { assertLocalEnv } from "./e2e/local-guard";

// Not 3000, so a running dev server is never mistaken for the test server.
const PORT = 3100;
const DB_URL = "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

// These take priority over .env.local in both `next build` and `next start`.
const env = {
  DATABASE_URL: process.env.DATABASE_URL ?? DB_URL,
  DIRECT_URL: process.env.DIRECT_URL ?? DB_URL,
  NEXT_PUBLIC_SUPABASE_URL:
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321",
  // The Supabase CLI's default key for local projects. Not a secret.
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH",
};

assertLocalEnv(env);

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
