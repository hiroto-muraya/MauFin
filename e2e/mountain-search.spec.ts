import { expect, type Locator, type Page, test } from "@playwright/test";

type Sample = {
  elapsedMs: number;
  isOpen: boolean;
  ariaExpanded: string | null;
};

/**
 * 開いた直後に閉じる現象を捉えるため、開閉状態を短い間隔で記録する。
 * 「一度も開かない」のか「開いてから閉じる」のかを区別するのが目的。
 */
async function sampleOpenState(
  page: Page,
  trigger: Locator,
  samples: number,
  intervalMs: number,
): Promise<Sample[]> {
  const timeline: Sample[] = [];

  for (let index = 0; index < samples; index += 1) {
    const isOpen = (await page.getByRole("listbox").count()) > 0;
    timeline.push({
      elapsedMs: index * intervalMs,
      isOpen,
      ariaExpanded: await trigger.getAttribute("aria-expanded"),
    });
    await page.waitForTimeout(intervalMs);
  }

  return timeline;
}

function summarize(timeline: Sample[]): string {
  return timeline.map((s) => (s.isOpen ? "o" : ".")).join("");
}

test.describe("検索画面の地域プルダウン", () => {
  const collectedErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    collectedErrors.length = 0;
    page.on("pageerror", (error) => {
      collectedErrors.push(`pageerror: ${error.message}`);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        collectedErrors.push(`console.error: ${message.text()}`);
      }
    });

    await page.goto("/search");
    await expect(page.getByRole("heading", { name: "山を探す" })).toBeVisible();
  });

  test("トリガーがフォームを送信しないこと", async ({ page }) => {
    const trigger = page.getByRole("button", { name: /地域/ });

    // type="submit" だと押した瞬間にGET送信が走り、閉じたように見える。
    await expect(trigger).toHaveAttribute("type", "button");

    // name付きのSelectはHiddenSelectを描画する。ここが無いと検索条件が送られない。
    const hiddenSelect = page.locator('select[name="region"]');
    await expect(hiddenSelect).toHaveCount(1);
  });

  test("クリックで開き、開いたまま維持されること", async ({ page }) => {
    const trigger = page.getByRole("button", { name: /地域/ });
    const urlBefore = page.url();

    await trigger.click();

    const timeline = await sampleOpenState(page, trigger, 16, 50);
    const openedAtLeastOnce = timeline.some((sample) => sample.isOpen);
    const openAtEnd = timeline[timeline.length - 1]?.isOpen ?? false;

    const diagnostics = {
      timeline: summarize(timeline),
      openedAtLeastOnce,
      openAtEnd,
      urlBefore,
      urlAfter: page.url(),
      urlChanged: page.url() !== urlBefore,
      bodyOverflow: await page.evaluate(
        () => getComputedStyle(document.body).overflow,
      ),
      bodyPaddingRight: await page.evaluate(
        () => getComputedStyle(document.body).paddingRight,
      ),
      pageScrollable: await page.evaluate(
        () => document.documentElement.scrollHeight > window.innerHeight,
      ),
      errors: collectedErrors,
    };

    console.log(`クリック診断: ${JSON.stringify(diagnostics, null, 2)}`);

    expect(openedAtLeastOnce, "一度も開かなかった").toBe(true);
    expect(openAtEnd, `開いた直後に閉じた: ${diagnostics.timeline}`).toBe(true);
  });

  test("キーボード操作で開き、開いたまま維持されること", async ({ page }) => {
    const trigger = page.getByRole("button", { name: /地域/ });

    await trigger.focus();
    await page.keyboard.press("Enter");

    const timeline = await sampleOpenState(page, trigger, 16, 50);
    const openedAtLeastOnce = timeline.some((sample) => sample.isOpen);
    const openAtEnd = timeline[timeline.length - 1]?.isOpen ?? false;

    console.log(
      `キーボード診断: ${JSON.stringify(
        { timeline: summarize(timeline), errors: collectedErrors },
        null,
        2,
      )}`,
    );

    expect(openedAtLeastOnce, "一度も開かなかった").toBe(true);
    expect(openAtEnd, "開いた直後に閉じた").toBe(true);
  });

  test("選択肢を選ぶとトリガーの表示が変わること", async ({ page }) => {
    const trigger = page.getByRole("button", { name: /地域/ });

    await trigger.click();
    await page.getByRole("option", { name: "長野県" }).click();

    await expect(trigger).toContainText("長野県");
    await expect(page.locator('select[name="region"]')).toHaveValue("長野県");
  });
});

/**
 * 画面が低いときにプルダウンの中身が背景からはみ出さないこと。
 *
 * react-aria は残りの表示領域に応じてPopoverへmax-heightをインラインで当てる。
 * ListBox側が固定の高さを持っているとPopoverの箱より高くなり、
 * 背景の外（＝ページのフォームの上）へ項目が描画されてしまう。
 * 選択肢が48件ある地域で顕著に出るため、地域のプルダウンで検証する。
 */
for (const viewportHeight of [300, 400, 520, 800]) {
  test(`画面高さ${viewportHeight}pxで地域プルダウンが背景に収まること`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: viewportHeight });
    await page.goto("/search");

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
        viewportHeight: window.innerHeight,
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
