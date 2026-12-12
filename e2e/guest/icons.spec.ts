import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";

/**
 * 未ログインで見える画面のアイコン。
 * ログイン画面と新規登録画面はServer Componentで描かれるため、この層で確認する。
 */

// 新規登録の導線は SIGNUP_ENABLED=true のときだけ表示される(src/config/features.ts)。
const signUpEnabled = process.env.SIGNUP_ENABLED === "true";

test("ログイン画面のボタンにアイコンが付く", async ({ page }) => {
  await page.goto(APP_ROUTES.login);

  const main = page.getByRole("main");

  await expect(
    main.getByRole("button", { name: "ログイン" }).locator("svg"),
  ).toHaveCount(1);
});

test("新規登録のリンクにアイコンが付く", async ({ page }) => {
  test.skip(!signUpEnabled, "SIGNUP_ENABLED=true のときだけ実行する");
  await page.goto(APP_ROUTES.login);

  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: "新規登録" })
      .locator("svg"),
  ).toHaveCount(1);
});

test("新規登録画面のボタンと導線にアイコンが付く", async ({ page }) => {
  test.skip(!signUpEnabled, "SIGNUP_ENABLED=true のときだけ実行する");
  await page.goto(APP_ROUTES.signUp);

  const main = page.getByRole("main");

  await expect(
    main.getByRole("button", { name: "ユーザー登録" }).locator("svg"),
  ).toHaveCount(1);
  await expect(
    main.getByRole("link", { name: "ログイン" }).locator("svg"),
  ).toHaveCount(1);
});

test("スマホ表示ではヘッダーのログイン導線をアイコンだけにする", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(APP_ROUTES.login);

  const navigation = page.getByRole("navigation", {
    name: "メインナビゲーション",
  });
  const loginLink = navigation.getByRole("link", { name: "ログイン" });

  await expect(loginLink.getByText("ログイン")).toBeHidden();
  await expect(loginLink.locator("svg")).toBeVisible();
});
