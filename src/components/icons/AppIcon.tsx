import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import {
  ICON_VIEW_BOX,
  type IconLayer,
  type IconMotion,
  type IconShape,
  iconShapeKey,
} from "./geometry";
import {
  type AppIconName,
  DEFAULT_ICON_MOTION,
  ICON_MOTIONS,
  ICON_SHAPES,
} from "./registry";

export type AppIconSize = "xs" | "sm" | "md" | "lg" | "xl";

/** 表示サイズ。文字の大きさに合わせて選ぶ。 */
const sizeStyles: Record<AppIconSize, string> = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-8",
};

/**
 * 面のクラス。
 * Tailwindはソースを文字列として走査するため、クラス名は組み立てずに直接書く。
 */
const faceStyles: Record<IconLayer, string> = {
  main: "icon-face-main",
  sub: "icon-face-sub",
};

/** ホバー時の動き。実際の動きは globals.css が持つ。 */
const motionStyles: Record<IconMotion, string> = {
  lift: "icon-motion-lift",
  forward: "icon-motion-forward",
  back: "icon-motion-back",
  down: "icon-motion-down",
  spin: "icon-motion-spin",
};

type IconColors = {
  main?: string;
  sub?: string;
};

type AppIconProps = {
  name: AppIconName;
  size?: AppIconSize;
  /**
   * 読み上げに乗せたい場合だけ指定する。
   * 省略時は装飾として扱い、隣の文字が読み上げられる前提にする。
   */
  label?: string;
  /** この1つだけ配色を変えたい場合に指定する。省略時はアプリ共通の設定に従う。 */
  colors?: IconColors;
  className?: string;
};

/** テーマ変数をこのアイコンの中だけ上書きする。 */
function toColorStyle(colors: IconColors | undefined): CSSProperties {
  if (colors === undefined) {
    return {};
  }

  return {
    ...(colors.main === undefined
      ? {}
      : { "--theme-icon-color-main": colors.main }),
    ...(colors.sub === undefined
      ? {}
      : { "--theme-icon-color-sub": colors.sub }),
  } as CSSProperties;
}

function shapeStyles(shape: IconShape): string {
  return cn(
    "icon-shape",
    shape.fill === undefined ? "fill-none" : faceStyles[shape.fill],
    shape.stroke === true ? "icon-edge" : "stroke-none",
  );
}

function renderShape(shape: IconShape) {
  const key = iconShapeKey(shape);
  const className = shapeStyles(shape);

  switch (shape.shape) {
    case "path":
      return <path key={key} className={className} d={shape.d} />;
    case "circle":
      return (
        <circle
          key={key}
          className={className}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
        />
      );
    case "rect":
      return (
        <rect
          key={key}
          className={className}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
        />
      );
    case "line":
      return (
        <line
          key={key}
          className={className}
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
        />
      );
  }
}

/**
 * 2色の半透明な面を重ねた幾何アイコン。
 * 色・不透明度・線幅・動きは `APP_ICON_THEME` から流し込まれるCSS変数で決まる。
 *
 * ホバー時の動きは、押せる要素に付く data-hovered を親として拾うCSSに任せている。
 * アイコン側でホバーを検知すると、ボタンの端を触ったときに反応しなくなる。
 */
export function AppIcon({
  name,
  size = "md",
  label,
  colors,
  className,
}: AppIconProps) {
  const isDecorative = label === undefined;
  const motion = ICON_MOTIONS[name] ?? DEFAULT_ICON_MOTION;

  return (
    <svg
      viewBox={ICON_VIEW_BOX}
      className={cn(
        "icon-root shrink-0",
        sizeStyles[size],
        motionStyles[motion],
        className,
      )}
      style={toColorStyle(colors)}
      role={isDecorative ? undefined : "img"}
      aria-hidden={isDecorative ? true : undefined}
      aria-label={label}
      // IEの名残でSVGがタブ順に入る環境があるため明示的に外す。
      focusable="false"
    >
      {ICON_SHAPES[name].map(renderShape)}
    </svg>
  );
}
