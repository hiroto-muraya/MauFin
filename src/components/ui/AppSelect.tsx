"use client";

import {
  Button,
  FieldError,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  type SelectProps,
  SelectValue,
  Text,
} from "react-aria-components";
import { AppIcon, type AppIconName } from "@/components/icons";
import { cn } from "@/lib/cn";

export type AppSelectOption = {
  value: string;
  label: string;
};

/**
 * プルダウンの最大高さ(px)。18remに相当する。
 * 画面が低い場合は react-aria が残りの表示領域に合わせてこれより小さく縮める。
 */
const POPOVER_MAX_HEIGHT = 288;

type AppSelectProps = Omit<
  SelectProps<AppSelectOption>,
  "className" | "children"
> & {
  label: string;
  /** input名。送信されるURLパラメータ名と一致させる。 */
  name: string;
  options: readonly AppSelectOption[];
  /** ラベルの前に置くアイコン。装飾なので読み上げ名は変わらない。 */
  icon?: AppIconName;
  description?: string;
  className?: string;
};

export function AppSelect({
  label,
  options,
  icon,
  description,
  className,
  ...props
}: AppSelectProps) {
  return (
    <Select {...props} className={cn("flex flex-col gap-1.5", className)}>
      <Label className="flex items-center gap-1.5 text-sm font-medium text-content-inverse">
        {icon === undefined ? null : <AppIcon name={icon} size="sm" />}
        {label}
      </Label>

      <Button
        className={cn(
          "flex w-full items-center justify-between gap-2",
          "border-ui border-content-inverse/25 bg-surface-field px-3 py-2.5 text-left",
          "text-content-inverse outline-hidden",
          "transition-[border-color,background-color]",
          "data-[hovered]:border-content-inverse/40",
          "data-[focus-visible]:border-action-primary data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-action-primary",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
          "motion-reduce:transition-none",
        )}
      >
        <SelectValue className="truncate" />
        <AppIcon name="caretDown" size="xs" />
      </Button>

      {description ? (
        <Text slot="description" className="text-xs text-content-inverse/70">
          {description}
        </Text>
      ) : null}

      <FieldError className="text-sm text-feedback-danger" />

      <Popover
        maxHeight={POPOVER_MAX_HEIGHT}
        className={cn(
          "w-[var(--trigger-width)] border-ui border-content-inverse/25 bg-surface-inverse",
          // react-aria が表示領域に応じて max-height をインラインで当てる。
          // 中身がそれを超えても背景の外へ描画されないよう切り落とす。
          "overflow-hidden",
          "shadow-lg shadow-scrim/40",
        )}
      >
        {/* Popover に当たった max-height を受け継ぐ。固定値にすると画面が低いときにはみ出す。 */}
        <ListBox className="max-h-[inherit] overflow-auto p-1 outline-hidden">
          {options.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label}
              className={cn(
                "cursor-default px-3 py-2 text-sm text-content-inverse outline-hidden",
                "data-[focused]:bg-action-primary",
                "data-[selected]:font-bold",
              )}
            >
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}
