import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";
import { LOGIN_STATUS } from "../../src/lib/auth/messages";

/**
 * ログイン画面のサーバー描画とSupabaseとの結合。
 * Server Componentの描画とServer Actionの往復はVitestでは検証できない。
 *
 * 通知の有無は`<main>`の中だけを見る。
 * ページ全体を対象にするとNext.jsの開発用オーバーレイを拾ってしまう。
 */

test("登録完了の通知をURLのステータスから表示する", async ({ page }) => {
  await page.goto(`${APP_ROUTES.login}?status=${LOGIN_STATUS.registered}`);

  await expect(page.getByRole("main").getByRole("status")).toContainText(
    "ユーザー登録が完了",
  );
});

test("未知のステータスでは通知を出さない", async ({ page }) => {
  await page.goto(`${APP_ROUTES.login}?status=hoge`);

  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "ログイン" })).toBeVisible();
  await expect(main.getByRole("status")).toHaveCount(0);
  await expect(main.getByRole("alert")).toHaveCount(0);
});

test("入力に不備があればSupabaseへ問い合わせず項目のエラーを出す", async ({
  page,
}) => {
  await page.goto(APP_ROUTES.login);

  // type="email" のネイティブ検証は通るが、アプリ側の形式チェックでは弾かれる値。
  await page.locator('input[name="email"]').fill("you@example");
  await page.locator('input[name="password"]').fill("password123");
  await page.getByRole("button", { name: "ログイン" }).click();

  await expect(
    page.getByText("メールアドレスの形式が正しくありません"),
  ).toBeVisible();
  await expect(page).toHaveURL(APP_ROUTES.login);
});

test("誤った認証情報ではログインできず画面に留まる", async ({ page }) => {
  await page.goto(APP_ROUTES.login);

  await page.locator('input[name="email"]').fill("not-registered@example.com");
  await page.locator('input[name="password"]').fill("wrong-password-12345");
  await page.getByRole("button", { name: "ログイン" }).click();

  await expect(
    page
      .getByRole("main")
      .getByRole("alert")
      .filter({ hasText: "メールアドレスまたはパスワードが正しくありません" }),
  ).toBeVisible();
  await expect(page).toHaveURL(APP_ROUTES.login);
});
