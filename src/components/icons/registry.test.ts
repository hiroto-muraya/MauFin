import { describe, expect, it } from "vitest";
import { APP_ICON_THEME } from "@/config/theme";
import type { IconShape } from "./geometry";
import { APP_ICON_NAMES, ICON_SHAPES } from "./registry";

/** ICON_VIEW_BOX の一辺。 */
const VIEW_BOX_SIZE = 42;

/** 輪郭は線幅の半分だけ形の外側へ広がる。 */
const STROKE_MARGIN = APP_ICON_THEME.strokeWidth / 2;

/**
 * viewBoxからはみ出す座標を持つか。
 *
 * pathの`d`は座標のほか円弧の半径やフラグも含むが、いずれも0〜42に収まる値なので、
 * 「上限を超える数値が無いこと」と「負の数が無いこと」で判定できる。
 */
function overflowsViewBox(shape: IconShape, margin: number): boolean {
  const upperBound = VIEW_BOX_SIZE - margin;

  switch (shape.shape) {
    case "path": {
      const numbers = (shape.d.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
      return shape.d.includes("-") || numbers.some((n) => n > upperBound);
    }
    case "circle":
      return (
        shape.cx - shape.r < margin ||
        shape.cy - shape.r < margin ||
        shape.cx + shape.r > upperBound ||
        shape.cy + shape.r > upperBound
      );
    case "rect":
      return (
        shape.x < margin ||
        shape.y < margin ||
        shape.x + shape.width > upperBound ||
        shape.y + shape.height > upperBound
      );
    case "line":
      return [shape.x1, shape.y1, shape.x2, shape.y2].some(
        (value) => value < margin || value > upperBound,
      );
  }
}

describe("アイコンの形", () => {
  it("名前が1つ以上ある", () => {
    expect(APP_ICON_NAMES.length).toBeGreaterThan(0);
  });

  it.each(APP_ICON_NAMES)("%s は形を持つ", (name) => {
    expect(ICON_SHAPES[name].length).toBeGreaterThan(0);
  });

  // 2色を重ねることがこのアイコンの表現そのものなので、片方だけのアイコンは作らない。
  it.each(APP_ICON_NAMES)("%s は main と sub の両方を使う", (name) => {
    const shapes: readonly IconShape[] = ICON_SHAPES[name];

    const usesMain = shapes.some(
      (shape) => shape.fill === "main" || shape.stroke === true,
    );
    const usesSub = shapes.some((shape) => shape.fill === "sub");

    expect(usesMain).toBe(true);
    expect(usesSub).toBe(true);
  });

  // 座標がviewBoxを外れると、表示サイズによらず端が切り落とされる。
  it.each(APP_ICON_NAMES)("%s は viewBox に収まる", (name) => {
    const shapes: readonly IconShape[] = ICON_SHAPES[name];

    for (const shape of shapes) {
      const margin = shape.stroke === true ? STROKE_MARGIN : 0;

      expect(
        overflowsViewBox(shape, margin),
        `${name} の ${shape.shape} が viewBox からはみ出している`,
      ).toBe(false);
    }
  });
});
