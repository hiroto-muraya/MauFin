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
  scrim: "#000000",
} as const;

type ThemeCustomProperties = CSSProperties &
  Record<`--theme-color-${string}`, string>;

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
};
