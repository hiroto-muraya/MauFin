import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AppAlertTone = "danger" | "success";

type AppAlertProps = {
  tone: AppAlertTone;
  children: ReactNode;
  className?: string;
};

const toneStyles: Record<AppAlertTone, string> = {
  danger:
    "border-feedback-danger/60 bg-feedback-danger/15 text-feedback-danger",
  success:
    "border-feedback-success/60 bg-feedback-success/15 text-feedback-success",
};

export function AppAlert({ tone, children, className }: AppAlertProps) {
  return (
    <p
      // エラーは操作の結果として即座に読み上げたいので assertive、
      // 完了通知は他の読み上げを妨げないよう polite にする。
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "border-ui px-3 py-2.5 text-sm leading-relaxed",
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </p>
  );
}
