import { defineConfig, devices } from "@playwright/test";
import { loadEnvFile } from "./e2e/loadEnvFile";

// Playwrightは.env.localを自動では読まないため、ここで読み込む。
loadEnvFile(".env.local");

const baseURL = process.env.E2E_BASE_URL ?? "https://localhost:3000";

export const STORAGE_STATE_PATH = "e2e/.auth/user.json";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    // 開発サーバーは --experimental-https の自己署名証明書で動くため検証を無効にする。
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    // ログインを1回だけ実行し、Cookieを使い回す。
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    // 未ログインの検証。setupを待たないのでsetupと並行して走る。
    {
      name: "guest",
      testDir: "./e2e/guest",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "authenticated",
      testDir: "./e2e/authenticated",
      use: {
        ...devices["Desktop Chrome"],
        storageState: STORAGE_STATE_PATH,
      },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: `${baseURL}/login`,
    reuseExistingServer: true,
    ignoreHTTPSErrors: true,
    timeout: 120_000,
  },
});
