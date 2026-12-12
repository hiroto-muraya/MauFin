import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";

/**
 * トップ画面から登山記録入力画面までの通し。
 *
 * 入力項目の構成・検証・APIへ送る内容は結合テストで担保しているため、ここでは
 * 「トップの導線 → proxyの認証 → Server Componentの描画 → 当日の受け渡し」が
 * つながっていることに絞る。
 *
 * 登録そのものは実行しない。写真がStorageに溜まり続け、テスト用アカウントの記録も
 * テストのたびに増えてしまうため。
 */

test("トップ画面の導線から登山記録入力画面へ進める（仕様書3）", async ({
  page,
}) => {
  await page.goto(APP_ROUTES.home);
  await page.getByRole("link", { name: /登山記録を作成/ }).click();
  await page.waitForURL(new RegExp(APP_ROUTES.newRecord));

  await expect(
    page.getByRole("heading", { name: "登山記録", level: 1 }),
  ).toBeVisible();
});

test("仕様書9-1の入力項目が並ぶ", async ({ page }) => {
  await page.goto(APP_ROUTES.newRecord);

  // 登山日の初期値と上限は当日。ビルド時の日付で固定されていないことまで見る。
  const climbedDate = page.getByLabel(/登山日/);
  const today = await climbedDate.getAttribute("max");
  expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await expect(climbedDate).toHaveValue(today ?? "");

  await expect(page.getByLabel("登った山")).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "天候" })).toBeVisible();
  await expect(page.getByRole("button", { name: "写真を選ぶ" })).toBeVisible();
  await expect(page.getByLabel("コメント")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "登山記録を登録" }),
  ).toBeVisible();
});

test("写真を選ぶと縮小表示され、取り除ける", async ({ page }) => {
  await page.goto(APP_ROUTES.newRecord);

  // 1x1の透明なPNG。縮小表示が実際に画像として読み込めることを見るため、中身のある画像を渡す。
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
  );
  await page.locator('input[type="file"]').setInputFiles({
    name: "summit.png",
    mimeType: "image/png",
    buffer: png,
  });

  // 選んだ写真は送る前にJPEGへ変換されるため、拡張子が .jpg に替わる。
  await expect(page.getByText("summit.jpg")).toBeVisible();
  await expect(page.getByText("1枚選択中")).toBeVisible();

  await page.getByRole("button", { name: "summit.jpgを取り除く" }).click();
  await expect(page.getByText("summit.jpg")).toBeHidden();
});
