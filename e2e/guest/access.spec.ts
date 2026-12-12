import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";

/**
 * proxy.ts による認証の振り分け。
 * ミドルウェアと実際のCookieが絡むため、下位のテストでは再現できない。
 */

const PROTECTED_PATHS = [
  APP_ROUTES.home,
  APP_ROUTES.search,
  `${APP_ROUTES.searchResults}?region=長野県`,
  APP_ROUTES.myPage,
];

for (const path of PROTECTED_PATHS) {
  test(`未ログインで ${path} を開くとログイン画面へ送られる`, async ({
    page,
  }) => {
    await page.goto(path);

    await expect(page).toHaveURL(APP_ROUTES.login);
    await expect(page.getByRole("heading", { name: "ログイン" })).toBeVisible();
  });
}

test("退避先のURLに検索条件を持ち越さない", async ({ page }) => {
  // 認証前のURLに条件が残ると、ログイン画面のURLから利用状況が読めてしまう。
  await page.goto(`${APP_ROUTES.searchResults}?region=長野県&difficulty=上級`);

  expect(new URL(page.url()).search).toBe("");
});

// 新規登録の導線は SIGNUP_ENABLED=true のときだけ表示される(src/config/features.ts)。
const signUpEnabled = process.env.SIGNUP_ENABLED === "true";

test("ログイン画面は未ログインでも開ける", async ({ page }) => {
  await page.goto(APP_ROUTES.login);

  await expect(page.getByRole("heading", { name: "ログイン" })).toBeVisible();
});

test.describe("新規登録が有効な環境", () => {
  test.skip(!signUpEnabled, "SIGNUP_ENABLED=true のときだけ実行する");

  test("ログイン画面から新規登録画面へ移動できる", async ({ page }) => {
    await page.goto(APP_ROUTES.login);

    await page.getByRole("link", { name: "新規登録" }).click();

    await expect(page).toHaveURL(APP_ROUTES.signUp);
    await expect(page.getByRole("heading", { name: "新規登録" })).toBeVisible();
  });
});

test.describe("新規登録が無効な環境", () => {
  test.skip(signUpEnabled, "SIGNUP_ENABLED=true のときは実行しない");

  test("ログイン画面に新規登録のリンクが出ない", async ({ page }) => {
    await page.goto(APP_ROUTES.login);

    await expect(page.getByRole("link", { name: "新規登録" })).toHaveCount(0);
  });

  test("新規登録画面を直接開いてもログイン画面へ戻される", async ({ page }) => {
    await page.goto(APP_ROUTES.signUp);

    await expect(page).toHaveURL(APP_ROUTES.login);
  });
});
