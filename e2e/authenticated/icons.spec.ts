import { expect, type Locator, type Page, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";
import { APP_ICON_THEME } from "../../src/config/theme";

/**
 * アイコンの見え方。
 *
 * 形と読み上げの扱いは `src/components/icons` のテストで担保しているので、ここでは
 * 下位層では再現できないことだけを見る。
 * - 色をCSS変数で渡しているため、実際に解決されるかはブラウザでしか分からない
 * - 文字とアイコンの並びや、ボタンからのはみ出しはjsdomでは計算されない
 * - ヘッダーとトップ画面はServer Componentなので、Vitestでは描画できない
 */

/** テーマの色をgetComputedStyleが返す表記へ合わせる。 */
function toRgb(hex: string): string {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);

  return `rgb(${red}, ${green}, ${blue})`;
}

/** 要素の内側にある、指定した層の面。 */
function face(control: Locator, layer: "main" | "sub"): Locator {
  return control.locator(`svg .icon-face-${layer}`).first();
}

async function styleOf(target: Locator, property: string): Promise<string> {
  return target.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

/** アイコンがボタンの内側に収まっているか。 */
async function assertFitsInside(
  control: Locator,
  icon: Locator,
): Promise<void> {
  const outer = await control.boundingBox();
  const inner = await icon.boundingBox();

  expect(outer).not.toBeNull();
  expect(inner).not.toBeNull();
  if (outer === null || inner === null) {
    return;
  }

  expect(inner.width).toBeGreaterThan(0);
  expect(inner.x).toBeGreaterThanOrEqual(outer.x);
  expect(inner.y).toBeGreaterThanOrEqual(outer.y);
  expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
  expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height);
}

/** ラベルとアイコンの上下中心が揃っているか。 */
async function assertVerticallyCentered(
  first: Locator,
  second: Locator,
): Promise<void> {
  const a = await first.boundingBox();
  const b = await second.boundingBox();

  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  if (a === null || b === null) {
    return;
  }

  const gap = Math.abs(a.y + a.height / 2 - (b.y + b.height / 2));
  expect(gap, `中心が ${gap}px ずれている`).toBeLessThanOrEqual(2);
}

async function gotoResults(page: Page, region: string): Promise<void> {
  await page.goto(APP_ROUTES.search);
  await page.getByRole("button", { name: /地域/ }).click();
  await page.getByRole("option", { name: region }).click();
  await page.getByRole("button", { name: "検索" }).click();
  await expect(page.getByRole("heading", { name: "検索結果" })).toBeVisible();
}

test("アプリ共通の設定どおりの2色でアイコンを塗る", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  const button = page.getByRole("button", { name: "検索" });

  await expect(face(button, "main")).toHaveCSS(
    "fill",
    toRgb(APP_ICON_THEME.colorMain),
  );
  await expect(face(button, "sub")).toHaveCSS(
    "fill",
    toRgb(APP_ICON_THEME.colorSub),
  );

  // 半透明で重ねることが2色アイコンの前提。不透明になると重なりが消える。
  // スタイルシートの読み込み前は既定値の1が返るため、反映されるまで待つ。
  await expect
    .poll(() => styleOf(face(button, "main"), "fill-opacity"))
    .toBe(String(APP_ICON_THEME.fillOpacity));
});

test("アイコンがボタンに収まり、ラベルと高さが揃う", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  const button = page.getByRole("button", { name: "検索" });
  const icon = button.locator("svg");

  await assertFitsInside(button, icon);
  await assertVerticallyCentered(icon, button.getByText("検索"));
});

test("ヘッダーの導線すべてにアイコンが並ぶ", async ({ page }) => {
  await page.goto(APP_ROUTES.home);

  const navigation = page.getByRole("navigation", {
    name: "メインナビゲーション",
  });

  for (const label of ["山を探す", "登山計画", "マイページ"]) {
    const link = navigation.getByRole("link", { name: label });
    await expect(link.locator("svg")).toHaveCount(1);
    await assertFitsInside(link, link.locator("svg"));
  }
});

test("スマホ表示ではヘッダーの導線をアイコンだけにして画面内へ収める", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(APP_ROUTES.home);

  const navigation = page.getByRole("navigation", {
    name: "メインナビゲーション",
  });

  for (const label of ["山を探す", "登山計画", "マイページ"]) {
    const link = navigation.getByRole("link", { name: label });
    await expect(link.getByText(label)).toBeHidden();
    await expect(link.locator("svg")).toBeVisible();
  }

  const headerBox = await page.locator("header").boundingBox();
  expect(headerBox).not.toBeNull();
  if (headerBox !== null) {
    expect(headerBox.x).toBeGreaterThanOrEqual(0);
    expect(headerBox.x + headerBox.width).toBeLessThanOrEqual(320);
  }
});

test("トップ画面の導線にアイコンと矢印が並ぶ", async ({ page }) => {
  await page.goto(APP_ROUTES.home);

  const link = page.getByRole("link", { name: /登山計画を始める/ });

  // 先頭のアイコンと末尾の矢印で2つ。
  await expect(link.locator("svg")).toHaveCount(2);
  await assertFitsInside(link, link.locator("svg").first());
  await assertFitsInside(link, link.locator("svg").last());
});

test("0件のときの案内にもアイコン付きの導線が出る", async ({ page }) => {
  // 山を登録していない県を選ぶと必ず0件になる。
  await gotoResults(page, "沖縄県");

  const link = page.getByRole("link", { name: "検索条件を変える" });

  await expect(link.locator("svg")).toHaveCount(1);
  await assertFitsInside(link, link.locator("svg"));
  await assertVerticallyCentered(
    link.locator("svg"),
    link.getByText("検索条件を変える"),
  );
});

test("マイページのログアウトにアイコンが付く", async ({ page }) => {
  await page.goto(APP_ROUTES.myPage);

  const button = page.getByRole("button", { name: "ログアウト" });

  await expect(button.locator("svg")).toHaveCount(1);
  await assertFitsInside(button, button.locator("svg"));
});

test("ホバーすると2色の重なりが濃くなり、少しだけ大きくなる", async ({
  page,
}) => {
  await page.goto(APP_ROUTES.search);

  const button = page.getByRole("button", { name: "検索" });
  const icon = button.locator("svg");

  expect(await styleOf(icon, "scale")).toBe("none");

  await button.hover();

  await expect
    .poll(() => styleOf(icon, "scale"))
    .toBe(String(APP_ICON_THEME.hoverScale));
  await expect
    .poll(() => styleOf(face(button, "sub"), "fill-opacity"))
    .toBe(String(APP_ICON_THEME.fillOpacityHover));
});

test("進む向きを持つアイコンは、ホバーで矢じりが前へ出る", async ({ page }) => {
  await page.goto(APP_ROUTES.home);

  const link = page.getByRole("link", { name: /登山計画を始める/ });
  const head = link.locator(".icon-motion-forward .icon-face-sub");

  expect(await styleOf(head, "translate")).toBe("none");

  await link.hover();

  await expect
    .poll(() => styleOf(head, "translate"))
    .toContain(`${APP_ICON_THEME.motionShift}px`);
});

test("動きを減らす設定では、位置も大きさも変えない", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP_ROUTES.search);

  const button = page.getByRole("button", { name: "検索" });

  await button.hover();

  // 色の濃さは動きではないので、反応が完全に無くならないよう残す。
  await expect
    .poll(() => styleOf(face(button, "sub"), "fill-opacity"))
    .toBe(String(APP_ICON_THEME.fillOpacityHover));
  expect(await styleOf(button.locator("svg"), "scale")).toBe("none");
});

test("アイコンを足しても読み上げ名は変わらない", async ({ page }) => {
  await page.goto(APP_ROUTES.search);

  // アイコンが読み上げに乗ると名前が変わり、この取得自体が失敗する。
  await expect(
    page.getByRole("button", { name: "検索", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "マイページ", exact: true }),
  ).toBeVisible();
});
