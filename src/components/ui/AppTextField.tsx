"use client";

import {
  FieldError,
  Input,
  Label,
  Text,
  TextArea,
  TextField,
  type TextFieldProps,
} from "react-aria-components";
import { cn } from "@/lib/cn";

type AppTextFieldProps = Omit<TextFieldProps, "className" | "children"> & {
  label: string;
  /** input名。サーバー側のエラーキーと一致させる。 */
  name: string;
  description?: string;
  placeholder?: string;
  autoComplete?: string;
  /** 複数行で入力させる。持ち物のように書く量が読めない項目で使う。 */
  multiline?: boolean;
  rows?: number;
  /**
   * 日付の下限・上限。`type="date"` のときだけ意味を持つ。
   * react-aria の TextField は持たない属性なので、入力要素へ直接渡す。
   */
  min?: string;
  max?: string;
  className?: string;
};

/** 入力欄の見た目。1行と複数行で揃える。 */
const fieldStyles = cn(
  "w-full border-ui border-content-inverse/25 bg-surface-field px-3 py-2.5",
  "text-content-inverse placeholder:text-content-inverse/40",
  "outline-hidden transition-[border-color,background-color]",
  "data-[hovered]:border-content-inverse/40",
  "data-[focused]:border-action-primary data-[focused]:outline-focus data-[focused]:outline-offset-2 data-[focused]:outline-action-primary",
  "data-[invalid]:border-feedback-danger",
  "data-[disabled]:opacity-60",
  "motion-reduce:transition-none",
);

export function AppTextField({
  label,
  description,
  placeholder,
  autoComplete,
  multiline = false,
  rows,
  min,
  max,
  className,
  ...props
}: AppTextFieldProps) {
  return (
    <TextField {...props} className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-sm font-medium text-content-inverse">
        {label}
        {props.isRequired ? (
          <span className="ml-1 text-feedback-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>

      {multiline ? (
        <TextArea
          placeholder={placeholder}
          rows={rows}
          className={cn(fieldStyles, "resize-y")}
        />
      ) : (
        <Input
          placeholder={placeholder}
          autoComplete={autoComplete}
          min={min}
          max={max}
          className={fieldStyles}
        />
      )}

      {description ? (
        <Text slot="description" className="text-xs text-content-inverse/70">
          {description}
        </Text>
      ) : null}

      <FieldError className="text-sm text-feedback-danger" />
    </TextField>
  );
}
