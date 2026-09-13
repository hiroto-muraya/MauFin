import { expect, type Page, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";
import { SEARCH_FIELD } from "../../src/lib/mountains/criteria";

/**
 * 一覧画面から山詳細画面までの通し。
 *
 * 表示項目の整形やnullの扱いは結合テストで担保しているため、ここでは
 * 「一覧の行 → URL → Server Component → Supabase → 描画」がつながっていることと、
 * 検索条件を保ったまま一覧へ戻れることに絞る。
 */

/** 一覧のカード。 */
function cards(page: Page) {
  return page.getByRole("article");
}

/** 検索を実行して一覧の描画完了まで待つ。 */
async function search(page: Page): Promise<void> {
  await page.getByRole("button", { name: "検索" }).click();
  await page.waitForURL(new RegExp(APP_ROUTES.searchResults));
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();
}

/** 一覧の先頭の山を開き、その山名を返す。 */
async function openFirstMountain(page: Page): Promise<string> {
  const first = cards(page).first();
  const name = (await first.getByRole("heading").innerText()).trim();

  await first.click();
  // テンプレートリテラルは `\d` を `d` に潰してしまうため String.raw で渡す。
  await page.waitForURL(new RegExp(String.raw`${APP_ROUTES.mountains}/\d+`));

  return name;
}

test("一覧の行から山詳細画面へ進める", async ({ page }) => {
  await page.goto(APP_ROUTES.search);
  await search(page);

  const name = await openFirstMountain(page);

  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
});

test("仕様書6-1の項目がDBの値で埋まる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);
  await search(page);
  await openFirstMountain(page);

  const facts = page.getByRole("definition");

  for (const term of [
    "地域",
    "標高",
    "難易度",
    "所要時間",
    "交通アクセス",
    "登山ルート",
    "地図",
  ]) {
    await expect(page.getByText(term, { exact: true })).toBeVisible();
  }

  await expect(page.getByRole("heading", { name: "概要" })).toBeVisible();
  // 値の側が空のまま描画されていないことまで見る。
  expect(await facts.count()).toBeGreaterThan(0);
  await expect(page.getByText(/\d+m/).first()).toBeVisible();
});

test("検索条件を保ったまま一覧へ戻れる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  await page.getByRole("button", { name: /地域/ }).click();
  await page.getByRole("option", { name: "長野県" }).click();
  await page
    .getByRole("radiogroup", { name: "日帰り可否" })
    .getByText("指定なし", { exact: true })
    .click();
  await search(page);

  const namesBefore = await cards(page).getByRole("heading").allInnerTexts();
  await openFirstMountain(page);

  await page.getByRole("link", { name: "検索結果に戻る" }).click();
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();

  expect(new URL(page.url()).searchParams.get(SEARCH_FIELD.region)).toBe(
    "長野県",
  );
  expect(await cards(page).getByRole("heading").allInnerTexts()).toEqual(
    namesBefore,
  );
});

test("存在しない山のURLは見つからない旨を出す", async ({ page }) => {
  const response = await page.goto(`${APP_ROUTES.mountains}/99999999`);

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "指定された山は見つかりませんでした。" }),
  ).toBeVisible();

  // ヘッダーにも同じ文言のリンクがあるため、本文の導線に絞る。
  await page.getByRole("main").getByRole("link", { name: "山を探す" }).click();
  await expect(page).toHaveURL(new RegExp(APP_ROUTES.search));
});
