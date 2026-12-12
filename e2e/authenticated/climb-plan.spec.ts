import { expect, type Page, test } from "@playwright/test";
import { APP_ROUTES, PLAN_MOUNTAIN_PARAM } from "../../src/config/navigation";

/**
 * 山詳細画面から登山計画画面までの通し。
 *
 * 入力項目の構成・検証・APIへ送る本文は結合テストで担保しているため、ここでは
 * 「山詳細のURL → 登山計画画面 → Server Component → Supabase → 登る山の描画」が
 * つながっていることに絞る。
 *
 * 登録そのものは実行しない。テスト用アカウントの計画がテストのたびに増えてしまい、
 * マイページ側のテストが安定しなくなるため。
 */

/** 検索して先頭の山の詳細画面を開き、その山名を返す。 */
async function openFirstMountain(page: Page): Promise<string> {
  await page.goto(APP_ROUTES.search);
  await page.getByRole("button", { name: "検索" }).click();
  await page.waitForURL(new RegExp(APP_ROUTES.searchResults));
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();

  const first = page.getByRole("article").first();
  const name = (await first.getByRole("heading").innerText()).trim();

  await first.click();
  await page.waitForURL(new RegExp(String.raw`${APP_ROUTES.mountains}/\d+`));

  return name;
}

test("山詳細から登山計画画面へ進むと、登る山が引き継がれる", async ({
  page,
}) => {
  const name = await openFirstMountain(page);

  await page.getByRole("link", { name: "登山計画を作成" }).click();
  await page.waitForURL(new RegExp(`${APP_ROUTES.plans}?`));

  expect(
    new URL(page.url()).searchParams.get(PLAN_MOUNTAIN_PARAM),
  ).not.toBeNull();
  await expect(page.getByRole("heading", { name: "登る山" })).toBeVisible();
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
});

test("仕様書7-1の入力項目が並ぶ", async ({ page }) => {
  await openFirstMountain(page);
  await page.getByRole("link", { name: "登山計画を作成" }).click();
  await page.waitForURL(new RegExp(`${APP_ROUTES.plans}?`));

  // 登山日時の初期値は操作日。時間帯の取り違えで前日が入っていないことまで見る。
  const plannedDate = page.getByLabel(/登山日時/);
  await expect(plannedDate).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);

  await expect(page.getByLabel("登山ルート")).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "宿泊" })).toBeVisible();
  await expect(page.getByLabel("メンバー")).toBeVisible();
  await expect(page.getByLabel("持ち物（ギア等）")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "登山計画を登録" }),
  ).toBeVisible();
});

test("宿泊するを選ぶと宿泊場所が現れる", async ({ page }) => {
  await openFirstMountain(page);
  await page.getByRole("link", { name: "登山計画を作成" }).click();
  await page.waitForURL(new RegExp(`${APP_ROUTES.plans}?`));

  await expect(page.getByLabel(/宿泊場所/)).toBeHidden();

  // react-aria のラジオは視覚的に隠れた input のため、ラベル側を押す。
  await page
    .getByRole("radiogroup", { name: "宿泊" })
    .getByText("宿泊する", { exact: true })
    .click();

  await expect(page.getByLabel(/宿泊場所/)).toBeVisible();
});

test("登る山が指定されていなければ山を探す導線を出す", async ({ page }) => {
  await page.goto(APP_ROUTES.plans);

  await expect(
    page.getByRole("heading", { name: "登山計画", exact: true }),
  ).toBeVisible();
  // 山をまだ選んでいないだけなので、エラーとしては出さない。
  await expect(
    page.getByText("登る山が決まっていません", { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);

  await page.getByRole("main").getByRole("link", { name: "山を探す" }).click();
  await expect(page).toHaveURL(new RegExp(APP_ROUTES.search));
});

test("存在しない山を指定した場合はエラーとして出す", async ({ page }) => {
  const response = await page.goto(
    `${APP_ROUTES.plans}?${PLAN_MOUNTAIN_PARAM}=99999999`,
  );

  // 山詳細画面と違い、この画面自体は存在するため404にはしない。
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "見つかりませんでした",
  );
  await expect(
    page.getByRole("button", { name: "登山計画を登録" }),
  ).toBeHidden();
});

// 一覧の中身はテスト用アカウントの登録状況で変わるため、描画されることだけを見る。
test("登山計画画面に登録済みの計画一覧が出る", async ({ page }) => {
  await page.goto(APP_ROUTES.plans);

  await expect(
    page.getByRole("heading", { name: "登録済みの登山計画" }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
});
