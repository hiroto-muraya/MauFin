/**
 * アイコンの形を表すデータ。
 *
 * 色を持たせず「どちらの層か」だけを持つ。実際の色はテーマ変数から与えるため、
 * 形の定義に手を入れずにアプリ全体の配色を差し替えられる。
 */

/** すべてのアイコンが共有する座標系。線幅もこの座標系での値。 */
export const ICON_VIEW_BOX = "0 0 42 42";

/** 面の色。main が輪郭と主役の面、sub が重ねる面。 */
export type IconLayer = "main" | "sub";

type IconPaint = {
  /** 面の色。省略すると塗らない。 */
  fill?: IconLayer;
  /** main色の線で輪郭を描くか。 */
  stroke?: boolean;
};

export type IconShape =
  | (IconPaint & { shape: "path"; d: string })
  | (IconPaint & { shape: "circle"; cx: number; cy: number; r: number })
  | (IconPaint & {
      shape: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
    })
  | (IconPaint & {
      shape: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    });

/**
 * ホバー時の動き方。
 *
 * - `lift`    2色の重なりが濃くなり、少しだけ手前に出る（既定）
 * - `forward` `lift` に加えて、矢じりが進む向きへ伸びる
 * - `back`    `lift` に加えて、矢じりが戻る向きへ伸びる
 * - `down`    `lift` に加えて、三角が下がる
 * - `spin`    `lift` に加えて、全体がわずかに回る
 */
export type IconMotion = "lift" | "forward" | "back" | "down" | "spin";

/**
 * 形の同一性を表す文字列。React の key に使う。
 * 1つのアイコンの中に同じ座標の形は現れないため、これで一意になる。
 */
export function iconShapeKey(shape: IconShape): string {
  switch (shape.shape) {
    case "path":
      return `path:${shape.d}`;
    case "circle":
      return `circle:${shape.cx},${shape.cy},${shape.r}`;
    case "rect":
      return `rect:${shape.x},${shape.y},${shape.width},${shape.height}`;
    case "line":
      return `line:${shape.x1},${shape.y1},${shape.x2},${shape.y2}`;
  }
}
