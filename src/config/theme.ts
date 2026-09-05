import type { CSSProperties } from "react";

export const APP_COLORS = {
  brand: "#00896c",
  homeCanvas: "#20524a",
  contentInverse: "#f4f7f6",
  actionPrimary: "#009f83",
  actionPrimaryHover: "#008c74",
  surfaceInverse: "#082f30",
  surfaceField: "#0b3a37",
  feedbackDanger: "#ff9d8f",
  feedbackSuccess: "#8fe3c4",
  iconAccent: "#19e0a5",
  scrim: "#000000",
} as const;

/**
 * アイコンの共通設定。
 *
 * ロゴと同じく、半透明のmain色とsub色を重ねて図形を作る。
 * 重なった部分が第3の色になることが表現の要なので、面は必ず半透明で塗る。
 * ここを差し替えるとアプリ内のアイコンの配色が一斉に変わる。
 */
export const APP_ICON_THEME = {
  /** 輪郭と主役の面。文字色と揃えて、どの背景でも図形の形が読めるようにする。 */
  colorMain: APP_COLORS.contentInverse,
  /**
   * main色に重ねる面。
   * ブランド色そのままだと action-primary や brand の背景に溶けて重なりが消えるため、
   * どの背景よりも明るく、かつ緑系に収まる色を使う。
   */
  colorSub: APP_COLORS.iconAccent,
  /** 面の不透明度。1にすると重なりが表現できなくなる。 */
  fillOpacity: 0.5,
  /** 線幅。ICON_VIEW_BOX の座標系（42）での値。 */
  strokeWidth: 4,

  /**
   * ホバー時のsub色の不透明度。
   * 2色の重なりが濃くなることを、全アイコン共通の反応にしている。
   */
  fillOpacityHover: 0.8,
  /** ホバー時の拡大率。 */
  hoverScale: 1.08,
  /** 動くアイコンの移動量。ICON_VIEW_BOX の座標系での値。 */
  motionShift: 3,
  motionDuration: "220ms",
  /** ホーム画面の演出と同じイージングを使い、アプリ全体で動きの質感を揃える。 */
  motionEase: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

type ThemeCustomProperties = CSSProperties &
  Record<`--theme-color-${string}`, string> &
  Record<`--theme-icon-${string}`, string>;

export const APP_THEME_STYLE: ThemeCustomProperties = {
  "--theme-color-brand": APP_COLORS.brand,
  "--theme-color-home-canvas": APP_COLORS.homeCanvas,
  "--theme-color-content-inverse": APP_COLORS.contentInverse,
  "--theme-color-action-primary": APP_COLORS.actionPrimary,
  "--theme-color-action-primary-hover": APP_COLORS.actionPrimaryHover,
  "--theme-color-surface-inverse": APP_COLORS.surfaceInverse,
  "--theme-color-surface-field": APP_COLORS.surfaceField,
  "--theme-color-feedback-danger": APP_COLORS.feedbackDanger,
  "--theme-color-feedback-success": APP_COLORS.feedbackSuccess,
  "--theme-color-scrim": APP_COLORS.scrim,

  "--theme-icon-color-main": APP_ICON_THEME.colorMain,
  "--theme-icon-color-sub": APP_ICON_THEME.colorSub,
  "--theme-icon-fill-opacity": String(APP_ICON_THEME.fillOpacity),
  "--theme-icon-stroke-width": String(APP_ICON_THEME.strokeWidth),
  "--theme-icon-fill-opacity-hover": String(APP_ICON_THEME.fillOpacityHover),
  "--theme-icon-hover-scale": String(APP_ICON_THEME.hoverScale),
  "--theme-icon-motion-shift": `${APP_ICON_THEME.motionShift}px`,
  "--theme-icon-motion-duration": APP_ICON_THEME.motionDuration,
  "--theme-icon-motion-ease": APP_ICON_THEME.motionEase,
};
