import { expect, test } from "@playwright/test";
import { APP_ROUTES, planDocumentPath } from "../../src/config/navigation";

/**
 * 登山計画書画面の描画。
 *
 * 入力項目・検証・作成と更新の呼び分けは結合テストで担保しているため、ここでは
 * Server Componentが計画を引けない場合の描画に絞る。
 *
 * 計画書の保存そのものは実行しない。テスト用アカウントに計画と計画書が
 * テストのたびに増えてしまうため。
 */

test("存在しない計画を指定した場合はエラーとして出す", async ({ page }) => {
  const response = await page.goto(planDocumentPath(99999999));

  // 登山計画画面と揃え、画面自体は出したうえで山を探す導線を示す。
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "登山計画書", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "見つかりませんでした",
  );
  await expect(page.getByRole("button", { name: "PDF保存" })).toBeHidden();
});

test("計画IDが数字でなければURLの誤りとして出す", async ({ page }) => {
  await page.goto(`${APP_ROUTES.plans}/abc/document`);

  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "URLが正しくありません",
  );
});
