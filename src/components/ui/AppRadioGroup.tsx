"use client";

import {
  FieldError,
  Label,
  Radio,
  RadioGroup,
  type RadioGroupProps,
  Text,
} from "react-aria-components";
import { AppIcon, type AppIconName } from "@/components/icons";
import { cn } from "@/lib/cn";

export type AppRadioOption = {
  value: string;
  label: string;
};

type AppRadioGroupProps = Omit<RadioGroupProps, "className" | "children"> & {
  label: string;
  /** input名。送信されるURLパラメータ名と一致させる。 */
  name: string;
  options: readonly AppRadioOption[];
  /** ラベルの前に置くアイコン。装飾なので読み上げ名は変わらない。 */
  icon?: AppIconName;
  description?: string;
  className?: string;
};

export function AppRadioGroup({
  label,
  options,
  icon,
  description,
  className,
  ...props
}: AppRadioGroupProps) {
  return (
    <RadioGroup {...props} className={cn("flex flex-col gap-1.5", className)}>
      <Label className="flex items-center gap-1.5 text-sm font-medium text-content-inverse">
        {icon === undefined ? null : <AppIcon name={icon} size="sm" />}
        {label}
      </Label>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            className={cn(
              "flex cursor-pointer items-center gap-2 outline-hidden",
              "border-ui border-content-inverse/25 bg-surface-field px-3 py-2.5",
              "text-sm text-content-inverse",
              "transition-[border-color,background-color]",
              "data-[hovered]:border-content-inverse/40",
              "data-[selected]:border-action-primary data-[selected]:bg-action-primary/20",
              "data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-action-primary",
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
              "motion-reduce:transition-none",
            )}
          >
            {({ isSelected }) => (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0 rounded-full",
                    isSelected
                      ? "border-4 border-action-primary"
                      : "border-ui border-content-inverse/40",
                  )}
                />
                {option.label}
              </>
            )}
          </Radio>
        ))}
      </div>

      {description ? (
        <Text slot="description" className="text-xs text-content-inverse/70">
          {description}
        </Text>
      ) : null}

      <FieldError className="text-sm text-feedback-danger" />
    </RadioGroup>
  );
}
