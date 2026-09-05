import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";

/**
 * マイページのサーバー描画。
 * ログイン中のユーザー情報をSupabaseのトークンから取り出せているかを確認する。
 */

test("共通ヘッダーからマイページへ入れる", async ({ page }) => {
  await page.goto(APP_ROUTES.home);

  await page.getByRole("link", { name: "マイページ" }).click();

  await expect(page).toHaveURL(APP_ROUTES.myPage);
  await expect(page.getByRole("heading", { name: "マイページ" })).toBeVisible();
});

test("ログイン中のアカウント情報を表示する", async ({ page }) => {
  await page.goto(APP_ROUTES.myPage);

  const account = page.getByRole("region", { name: "アカウント情報" });
  await expect(account).toBeVisible();
  await expect(account).toContainText(process.env.TEST_USER_EMAIL ?? "");
});

test("ログイン済みならログイン画面には留まらずトップへ戻される", async ({
  page,
}) => {
  await page.goto(APP_ROUTES.login);

  await expect(page).toHaveURL(APP_ROUTES.home);
});
