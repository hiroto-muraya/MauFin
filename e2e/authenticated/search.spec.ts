import { expect, type Page, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";
import { SEARCH_FIELD } from "../../src/lib/mountains/criteria";

/**
 * 検索画面から一覧画面までの通し。
 *
 * 条件の解釈や並び替えの規則は単体テストで担保しているため、ここでは
 * 「URL → Server Component → Supabase → 描画」がつながっていることに絞る。
 */

/** 一覧のカード。適用中の条件表示にも同じ文字列が出るため、必ずここを起点に数える。 */
function cards(page: Page) {
  return page.getByRole("article");
}

/**
 * 検索を実行して一覧の描画完了まで待つ。
 * URLの変化だけでは loading.tsx の骨組みが出ている最中に進んでしまう。
 */
async function search(page: Page): Promise<void> {
  await page.getByRole("button", { name: "検索" }).click();
  await page.waitForURL(new RegExp(APP_ROUTES.searchResults));
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();
}

/** プルダウンから選ぶ。 */
async function choose(
  page: Page,
  field: RegExp,
  optionLabel: string,
): Promise<void> {
  await page.getByRole("button", { name: field }).click();
  await page.getByRole("option", { name: optionLabel }).click();
}

/**
 * 日帰り可否を選ぶ。
 * react-aria のラジオは視覚的に隠れた input のため、ラベル側を押す。
 */
async function chooseDayTrip(page: Page, label: string): Promise<void> {
  await page
    .getByRole("radiogroup", { name: "日帰り可否" })
    .getByText(label, { exact: true })
    .click();
}

test("トップ画面から検索画面へ入れる", async ({ page }) => {
  await page.goto(APP_ROUTES.home);

  await page.getByRole("link", { name: /登山計画を始める/ }).click();

  await expect(page).toHaveURL(new RegExp(APP_ROUTES.search));
  await expect(page.getByRole("heading", { name: "山を探す" })).toBeVisible();
});

test("初期状態の検索は日帰りできる山だけを返す", async ({ page }) => {
  await page.goto(APP_ROUTES.search);
  await search(page);

  const count = await cards(page).count();
  expect(count).toBeGreaterThan(0);

  await expect(cards(page).getByText("日帰り可")).toHaveCount(count);
  await expect(cards(page).getByText("日帰り不可")).toHaveCount(0);
});

test("「指定なし」にすると日帰りできない山も含まれる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  await chooseDayTrip(page, "指定なし");
  await search(page);

  const total = await cards(page).count();
  const stayRequired = await cards(page).getByText("日帰り不可").count();

  expect(stayRequired).toBeGreaterThan(0);
  expect(total).toBeGreaterThan(stayRequired);
});

test("地域を選ぶとその地域の山だけになる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  await choose(page, /地域/, "長野県");
  await chooseDayTrip(page, "指定なし");
  await search(page);

  expect(new URL(page.url()).searchParams.get(SEARCH_FIELD.region)).toBe(
    "長野県",
  );

  const count = await cards(page).count();
  expect(count).toBeGreaterThan(0);
  await expect(cards(page).getByText("長野県")).toHaveCount(count);
});

test("検索条件がURLに残り、開き直しても同じ結果になる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  await choose(page, /難易度/, "初級");
  await search(page);

  const url = page.url();
  const namesBefore = await cards(page).getByRole("heading").allInnerTexts();
  expect(namesBefore.length).toBeGreaterThan(0);

  await page.goto(url);
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();
  const namesAfter = await cards(page).getByRole("heading").allInnerTexts();

  expect(namesAfter).toEqual(namesBefore);
});

test("並び替えると画面上の標高が低い順になる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);
  await chooseDayTrip(page, "指定なし");
  await search(page);

  await page.getByRole("link", { name: "標高が低い順" }).click();
  await expect(page).toHaveURL(/sort=elevation/);
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();

  const texts = await cards(page).allInnerTexts();
  const elevations = texts.map((text) =>
    Number(text.match(/(\d+)m/)?.[1] ?? 0),
  );

  expect(elevations.length).toBeGreaterThan(1);
  expect(elevations).not.toContain(0);
  expect(elevations).toEqual([...elevations].sort((a, b) => a - b));
});

test("選択中の並び順が分かる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);
  await search(page);

  await expect(page.getByRole("link", { name: "山名順" })).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("結果が0件なら条件を保ったまま検索画面へ戻せる", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  // 山を登録していない県を選ぶと必ず0件になる。
  await choose(page, /地域/, "沖縄県");
  await search(page);

  await expect(
    page.getByRole("heading", { name: "条件に合う山が見つかりませんでした" }),
  ).toBeVisible();
  await expect(cards(page)).toHaveCount(0);

  await page.getByRole("link", { name: "検索条件を変える" }).click();

  await expect(page).toHaveURL(new RegExp(APP_ROUTES.search));
  await expect(page.getByRole("button", { name: /沖縄県/ })).toBeVisible();
});

test("適用中の条件を一覧画面に表示する", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  await choose(page, /標高/, "2000m以上");
  await search(page);

  const applied = page.getByRole("list", { name: "適用中の検索条件" });
  await expect(applied).toContainText("2000m以上");
  await expect(applied).toContainText("日帰り可");
});
