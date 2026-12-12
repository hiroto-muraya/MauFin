import * as React from "react";

/**
 * React の `<ViewTransition>`。
 *
 * `ViewTransition` はNext.jsが同梱するReactのcanary版にしか無く、テストで使う
 * 安定版のReactには存在しない。無い環境では子要素をそのまま描画し、
 * アニメーションしないだけで画面は変わらないようにする。
 */
export function AppViewTransition({
  children,
  ...props
}: React.ViewTransitionProps) {
  const ViewTransition: typeof React.ViewTransition | undefined =
    React.ViewTransition;

  if (ViewTransition === undefined) {
    return <>{children}</>;
  }
  return <ViewTransition {...props}>{children}</ViewTransition>;
}
