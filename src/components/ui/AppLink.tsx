"use client";

import { Link, type LinkProps } from "react-aria-components";
import {
  AppIcon,
  type AppIconName,
  type AppIconSize,
} from "@/components/icons";
import { cn } from "@/lib/cn";

export type AppLinkVariant =
  | "brand"
  | "navigation"
  | "headerAction"
  | "primary"
  | "secondary"
  | "chip"
  | "chipCurrent"
  | "action"
  | "card";

type AppLinkProps = LinkProps & {
  variant?: AppLinkVariant;
  /** ラベルの前に置くアイコン。装飾なので読み上げには乗らない。 */
  icon?: AppIconName;
};

const baseStyles = cn(
  "outline-hidden",
  "transition-[color,background-color,border-color,transform]",
  "data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-4 data-[focus-visible]:outline-content-inverse",
  "motion-reduce:transition-none",
);

const variantStyles: Record<AppLinkVariant, string> = {
  brand: "shrink-0",
  navigation: cn(
    "inline-flex items-center gap-1.5 px-1 py-1",
    "text-content-inverse data-[hovered]:text-content-inverse/80",
  ),
  headerAction: cn(
    "inline-flex items-center gap-1.5",
    "border-hairline border-white/30 bg-content-inverse/20 px-3 py-1.5 text-content-inverse sm:px-4",
    "data-[hovered]:bg-content-inverse/30 data-[pressed]:bg-content-inverse/35",
  ),
  primary: cn(
    "group flex min-h-18 w-[min(17rem,calc(100vw-2rem))] items-center justify-between gap-3 px-4 py-3 text-content-inverse",
    "bg-action-primary data-[hovered]:bg-action-primary-hover data-[pressed]:bg-action-primary-hover",
  ),
  secondary: cn(
    "group flex min-h-18 w-[min(17rem,calc(100vw-2rem))] items-center justify-between gap-3 px-4 py-3 text-content-inverse",
    "border-ui border-content-inverse/35 bg-surface-inverse/65",
    "data-[hovered]:bg-surface-inverse/80 data-[pressed]:bg-surface-inverse/90",
  ),
  // 絞り込みや並び替えの選択肢。選択中は chipCurrent を使う。
  chip: cn(
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-content-inverse",
    "border-ui border-content-inverse/35 bg-surface-inverse/65",
    "data-[hovered]:bg-surface-inverse/85 data-[pressed]:bg-surface-inverse/90",
  ),
  chipCurrent: cn(
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-content-inverse",
    "border-ui border-action-primary bg-action-primary",
    "data-[hovered]:bg-action-primary-hover data-[pressed]:bg-action-primary-hover",
  ),
  // 一覧の1件。カード全体が詳細画面への導線になる。
  card: cn(
    "block border-ui border-content-inverse/20 bg-surface-inverse/65 p-4",
    "data-[hovered]:bg-surface-inverse/85 data-[pressed]:bg-surface-inverse/90",
  ),
  // AppButton の primary と同じ見た目で、遷移を伴う主要導線に使う。
  action: cn(
    "inline-flex min-h-12 items-center justify-center gap-2 px-4 py-3 font-bold text-content-inverse",
    "bg-action-primary data-[hovered]:bg-action-primary-hover data-[pressed]:bg-action-primary-hover",
  ),
};

/** 文字の大きさに合わせたアイコンの寸法。 */
const variantIconSizes: Record<AppLinkVariant, AppIconSize> = {
  brand: "md",
  navigation: "sm",
  headerAction: "sm",
  primary: "lg",
  secondary: "lg",
  chip: "sm",
  chipCurrent: "sm",
  action: "md",
  card: "md",
};

export function AppLink({
  className,
  variant = "navigation",
  icon,
  children,
  ...props
}: AppLinkProps) {
  return (
    <Link
      {...props}
      className={(renderProps) =>
        cn(
          baseStyles,
          variantStyles[variant],
          typeof className === "function" ? className(renderProps) : className,
        )
      }
    >
      {(renderProps) => (
        <>
          {icon === undefined ? null : (
            <AppIcon name={icon} size={variantIconSizes[variant]} />
          )}
          {typeof children === "function" ? children(renderProps) : children}
        </>
      )}
    </Link>
  );
}
