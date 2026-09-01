"use client";

import { Button, type ButtonProps } from "react-aria-components";
import {
  AppIcon,
  type AppIconName,
  type AppIconSize,
} from "@/components/icons";
import { cn } from "@/lib/cn";

export type AppButtonVariant = "primary" | "secondary" | "headerAction";

type AppButtonProps = ButtonProps & {
  variant?: AppButtonVariant;
  /** ラベルの前に置くアイコン。装飾なので読み上げには乗らない。 */
  icon?: AppIconName;
};

const baseStyles = cn(
  "inline-flex items-center justify-center gap-2 outline-hidden",
  "transition-[color,background-color,border-color,opacity]",
  "data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-4 data-[focus-visible]:outline-content-inverse",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
  "motion-reduce:transition-none",
);

const variantStyles: Record<AppButtonVariant, string> = {
  primary: cn(
    "min-h-12 px-4 py-3 font-bold text-content-inverse",
    "bg-action-primary data-[hovered]:bg-action-primary-hover data-[pressed]:bg-action-primary-hover",
  ),
  secondary: cn(
    "min-h-12 px-4 py-3 font-bold text-content-inverse",
    "border-ui border-content-inverse/35 bg-surface-inverse/65",
    "data-[hovered]:bg-surface-inverse/80 data-[pressed]:bg-surface-inverse/90",
  ),
  headerAction: cn(
    "border-hairline border-white/30 bg-content-inverse/20 px-3 py-1.5 text-content-inverse sm:px-4",
    "data-[hovered]:bg-content-inverse/30 data-[pressed]:bg-content-inverse/35",
  ),
};

/** 文字の大きさに合わせたアイコンの寸法。 */
const variantIconSizes: Record<AppButtonVariant, AppIconSize> = {
  primary: "md",
  secondary: "md",
  headerAction: "sm",
};

export function AppButton({
  className,
  variant = "primary",
  icon,
  children,
  ...props
}: AppButtonProps) {
  return (
    <Button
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
    </Button>
  );
}
