import { expect, test } from "@playwright/test";
import { APP_ROUTES, myPageTabPath } from "../../src/config/navigation";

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

/**
 * 3つの一覧が `/api/mypage/*` から実際に取得できること。
 * 一覧の中身や状態の出し分けは結合テストで担保しているため、ここでは取得が
 * 読み込み中のまま止まらず、一覧か空の案内のどちらかに落ち着くことだけを見る。
 */
test("3つの一覧をタブで切り替えられ、どれも取得を終える", async ({ page }) => {
  await page.goto(APP_ROUTES.myPage);

  for (const [label, busyText] of [
    ["登山候補", "登山候補を読み込んでいます"],
    ["登山計画", "登山計画を読み込んでいます"],
    ["登山記録", "登山記録を読み込んでいます"],
  ] as const) {
    await page.getByRole("tab", { name: label }).click();

    const panel = page.getByRole("tabpanel", { name: label });
    await expect(panel).toBeVisible();
    await expect(panel.getByText(busyText)).toBeHidden();
    await expect(panel.getByRole("alert")).toHaveCount(0);
  }
});

test("URLで指定した一覧を開いた状態で表示する", async ({ page }) => {
  await page.goto(myPageTabPath("records"));

  await expect(page.getByRole("tab", { name: "登山記録" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});
