import type { IconMotion, IconShape } from "./geometry";

/**
 * アイコンの形の一覧。
 *
 * ロゴと同じ表現に揃えるため、どのアイコンも次の作りにしている。
 * - 主役の形は main色の面 + main色の輪郭
 * - そこへ sub色の面を重ね、重なった部分を第3の色として見せる
 * - 座標は ICON_VIEW_BOX（42四方）。輪郭は線幅の半分だけ外へ広がるので、
 *   輪郭を持つ形は 2〜40 の範囲に収める
 */
export const ICON_SHAPES = {
  /** 虫めがね。検索。 */
  search: [
    { shape: "circle", cx: 16, cy: 16, r: 13, fill: "main", stroke: true },
    { shape: "path", d: "M6.81 6.81A13 13 0 0 0 25.19 25.19Z", fill: "sub" },
    { shape: "line", x1: 26, y1: 26, x2: 38, y2: 38, stroke: true },
  ],

  /**
   * 二つの峰が連なる稜線。
   * 提供された mountain.svg を42四方へ収まる座標へ引き直したもので、
   * plan と height でも同じかたちを使い回す。
   */
  mountain: [
    {
      shape: "path",
      d: "M21 13L38 30H4L14 18L17 21L21 13Z",
      fill: "main",
      stroke: true,
    },
    { shape: "path", d: "M20 28H8L14 21L20 28Z", fill: "sub" },
  ],

  /**
   * 山に立てた旗。登山計画。
   * 16pxでも旗と分かるよう、参考にした clum_plan.svg より旗を大きく取っている。
   */
  plan: [
    { shape: "line", x1: 6, y1: 4, x2: 6, y2: 38, stroke: true },
    { shape: "path", d: "M8 6L26 14L8 22Z", fill: "sub" },
    {
      shape: "path",
      d: "M26 24L38 37H13L20 28L23 30L26 24Z",
      fill: "main",
      stroke: true,
    },
  ],

  /** 人。マイページ。 */
  person: [
    { shape: "circle", cx: 21, cy: 11, r: 7, fill: "main", stroke: true },
    { shape: "path", d: "M8 38A13 13 0 0 1 34 38Z", fill: "sub", stroke: true },
  ],

  /** 罫線の入った紙。登山記録。 */
  record: [
    {
      shape: "rect",
      x: 9,
      y: 5,
      width: 24,
      height: 32,
      fill: "main",
      stroke: true,
    },
    { shape: "path", d: "M31 35H11L31 11V35Z", fill: "sub" },
    { shape: "line", x1: 14, y1: 14, x2: 27, y2: 14, stroke: true },
    { shape: "line", x1: 14, y1: 22, x2: 27, y2: 22, stroke: true },
    { shape: "line", x1: 14, y1: 30, x2: 27, y2: 30, stroke: true },
  ],

  /** 戸口へ入る矢印。ログイン。 */
  login: [
    { shape: "path", d: "M22 5H36V37H22", fill: "main", stroke: true },
    { shape: "line", x1: 4, y1: 21, x2: 12, y2: 21, stroke: true },
    { shape: "path", d: "M21 21L8 29V13L21 21Z", fill: "sub" },
  ],

  /** 戸口から出る矢印。ログアウト。loginと左右が逆になる。 */
  logout: [
    { shape: "path", d: "M20 5H6V37H20", fill: "main", stroke: true },
    { shape: "line", x1: 24, y1: 21, x2: 28, y2: 21, stroke: true },
    { shape: "path", d: "M38 21L25 29V13L38 21Z", fill: "sub" },
  ],

  /** 人と＋。新規登録。 */
  userAdd: [
    { shape: "circle", cx: 16, cy: 12, r: 7, fill: "main", stroke: true },
    { shape: "path", d: "M4 37A12 12 0 0 1 28 37Z", fill: "sub", stroke: true },
    { shape: "line", x1: 34, y1: 11, x2: 34, y2: 19, stroke: true },
    { shape: "line", x1: 30, y1: 15, x2: 38, y2: 15, stroke: true },
  ],

  /** 右向きの矢印。次の画面へ進む導線。 */
  arrowRight: [
    // 軸は矢じりへ十分に差し込んでおく。ホバーで矢じりだけが前へ出ても切れないようにする。
    { shape: "line", x1: 5, y1: 21, x2: 27, y2: 21, stroke: true },
    { shape: "path", d: "M38 21L24 30V12L38 21Z", fill: "sub" },
  ],

  /** 左向きの矢印。前の画面へ戻る導線。arrowRightと左右が逆になる。 */
  arrowLeft: [
    { shape: "line", x1: 15, y1: 21, x2: 37, y2: 21, stroke: true },
    { shape: "path", d: "M4 21L18 30V12L4 21Z", fill: "sub" },
  ],

  /** 下向きの三角。プルダウンが開くことを示す。 */
  caretDown: [
    { shape: "path", d: "M21 30L34 14H8L21 30Z", fill: "sub", stroke: true },
  ],

  /** つまみ付きの2本のスライダー。検索条件の変更。 */
  filter: [
    { shape: "line", x1: 5, y1: 14, x2: 37, y2: 14, stroke: true },
    { shape: "line", x1: 5, y1: 28, x2: 37, y2: 28, stroke: true },
    { shape: "circle", cx: 15, cy: 14, r: 5, fill: "sub", stroke: true },
    { shape: "circle", cx: 28, cy: 28, r: 5, fill: "sub", stroke: true },
  ],

  /** 短くなっていく行。並び順（山名順）。 */
  sortName: [
    { shape: "rect", x: 6, y: 8, width: 30, height: 6, fill: "sub" },
    { shape: "line", x1: 8, y1: 22, x2: 28, y2: 22, stroke: true },
    { shape: "line", x1: 8, y1: 32, x2: 19, y2: 32, stroke: true },
  ],

  /** 日本列島。地域。 */
  region: [
    {
      shape: "path",
      d: "M38 34H32V32H26V36H20V29H10V24H26V14H38V34Z",
      fill: "main",
      stroke: true,
    },
    {
      shape: "rect",
      x: 28,
      y: 3,
      width: 10,
      height: 7,
      fill: "sub",
      stroke: true,
    },
    {
      shape: "rect",
      x: 3,
      y: 26,
      width: 5,
      height: 8,
      fill: "main",
      stroke: true,
    },
  ],

  /** 星。難易度。左半分をsub色にして2色にしている。 */
  star: [
    {
      shape: "path",
      d: "M21 9L23.94 17.96L33.37 17.98L25.76 23.55L28.64 32.52L21 27L13.36 32.52L16.25 23.55L8.64 17.98L18.06 17.96L21 9Z",
      fill: "main",
      stroke: true,
    },
    {
      shape: "path",
      d: "M21 9L18.06 17.96L8.64 17.98L16.25 23.55L13.36 32.52L21 27L21 9Z",
      fill: "sub",
    },
  ],

  /** 上を向いた矢印と山。標高。 */
  height: [
    { shape: "path", d: "M7 3L13 14H1L7 3Z", fill: "sub" },
    { shape: "line", x1: 7, y1: 14, x2: 7, y2: 26, stroke: true },
    {
      shape: "path",
      d: "M21 20L38 37H4L14 25L17 28L21 20Z",
      fill: "main",
      stroke: true,
    },
  ],

  /** 文字盤と針。予定時刻。右上の扇形をsub色にして2色にしている。 */
  clock: [
    { shape: "circle", cx: 21, cy: 21, r: 17, fill: "main", stroke: true },
    { shape: "path", d: "M21 21V4A17 17 0 0 1 38 21Z", fill: "sub" },
    { shape: "line", x1: 21, y1: 21, x2: 21, y2: 11, stroke: true },
    { shape: "line", x1: 21, y1: 21, x2: 29, y2: 25, stroke: true },
  ],

  /** 稜線の向こうの陽。日帰り可否。 */
  dayTrip: [
    { shape: "circle", cx: 27, cy: 16, r: 6, fill: "sub", stroke: true },
    {
      shape: "path",
      d: "M21 20L38 37H4L14 25L17 28L21 20Z",
      fill: "main",
      stroke: true,
    },
  ],
} as const satisfies Record<string, readonly IconShape[]>;

export type AppIconName = keyof typeof ICON_SHAPES;

export const APP_ICON_NAMES = Object.keys(ICON_SHAPES) as AppIconName[];

/**
 * 既定と違う動きをするアイコン。
 *
 * 動きは絵の意味に沿うものだけに絞る。すべてに固有の動きを与えると、
 * 画面のあちこちが勝手に動いて操作の手掛かりにならなくなる。
 */
export const ICON_MOTIONS: Partial<Record<AppIconName, IconMotion>> = {
  arrowRight: "forward",
  arrowLeft: "back",
  login: "forward",
  logout: "forward",
  caretDown: "down",
  star: "spin",
};

export const DEFAULT_ICON_MOTION: IconMotion = "lift";
