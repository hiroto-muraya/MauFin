import { expect, test } from "@playwright/test";
import { APP_ROUTES } from "../../src/config/navigation";

/**
 * プルダウンの実レイアウト。
 * jsdomは位置やサイズを計算しないため、この層でしか検出できない。
 *
 * react-aria は残りの表示領域に応じてPopoverへmax-heightをインラインで当てる。
 * ListBox側が固定の高さを持っているとPopoverの箱より高くなり、
 * 背景の外（＝ページのフォームの上）へ項目が描画されてしまう。
 * 選択肢が48件ある地域で顕著に出るため、地域のプルダウンで検証する。
 */
for (const viewportHeight of [300, 400, 520, 800]) {
  test(`画面高さ${viewportHeight}pxで地域プルダウンが背景に収まる`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: viewportHeight });
    await page.goto(APP_ROUTES.search);

    await page.getByRole("button", { name: /地域/ }).click();
    await expect(page.getByRole("listbox")).toBeVisible();

    const metrics = await page.evaluate(() => {
      const listbox = document.querySelector('[role="listbox"]');
      if (listbox === null) {
        return null;
      }
      const popover =
        listbox.closest("[data-placement]") ?? listbox.parentElement;
      const listboxRect = listbox.getBoundingClientRect();
      const popoverRect = popover?.getBoundingClientRect() ?? null;

      return {
        listboxBottom: Math.round(listboxRect.bottom),
        popoverTop: Math.round(popoverRect?.top ?? 0),
        popoverBottom: Math.round(popoverRect?.bottom ?? 0),
      };
    });

    expect(metrics).not.toBeNull();

    // ボーダー1px分の差はPopover側のoverflow-hiddenで描画されないため許容する。
    const overflowPx =
      (metrics?.listboxBottom ?? 0) - (metrics?.popoverBottom ?? 0);
    expect(
      overflowPx,
      `リストがPopoverの下端から ${overflowPx}px はみ出している`,
    ).toBeLessThanOrEqual(1);

    // Popoverが画面外へ飛び出していないこと。
    expect(metrics?.popoverTop ?? -1).toBeGreaterThanOrEqual(0);
    expect(metrics?.popoverBottom ?? 0).toBeLessThanOrEqual(viewportHeight);
  });
}

test("実ブラウザでプルダウンが開いたまま維持され、選択できる", async ({
  page,
}) => {
  await page.goto(APP_ROUTES.search);

  const trigger = page.getByRole("button", { name: /地域/ });
  await trigger.click();

  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  // 開いた直後に閉じないこと。
  await page.waitForTimeout(500);
  await expect(listbox).toBeVisible();

  await page.getByRole("option", { name: "長野県" }).click();

  await expect(trigger).toContainText("長野県");
});
