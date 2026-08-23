import { expect, test as setup } from "@playwright/test";
import { STORAGE_STATE_PATH } from "../playwright.config";

/**
 * proxy.tsが全ページを認証で保護しているため、テスト本体を動かす前に
 * ログイン済みのCookieを作って保存する。
 *
 * 認証情報は .env.local の TEST_USER_EMAIL / TEST_USER_PASSWORD から読む（.env*はgit管理外）。
 */
setup("ログイン済みのセッションを保存する", async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  expect(
    email,
    "TEST_USER_EMAIL が未設定です。.env.local にテスト用アカウントを設定してください。",
  ).toBeTruthy();
  expect(
    password,
    "TEST_USER_PASSWORD が未設定です。.env.local にテスト用アカウントを設定してください。",
  ).toBeTruthy();

  await page.goto("/login");

  await page.locator('input[name="email"]').fill(email ?? "");
  await page.locator('input[name="password"]').fill(password ?? "");
  await page.getByRole("button", { name: "ログイン" }).click();

  // ログイン成功時はトップ画面へ遷移する。失敗時はAppAlertが出て留まる。
  await expect(page).toHaveURL("/", { timeout: 15_000 });

  await page.context().storageState({ path: STORAGE_STATE_PATH });
});
