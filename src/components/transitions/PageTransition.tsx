"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppViewTransition } from "@/components/transitions/AppViewTransition";
import { PAGE_TRANSITION } from "@/config/transitions";

/** 遷移の種類ごとのアニメーション。種類のクラス名で globals.css の動きを選ぶ。 */
const PAGE_ANIMATIONS = {
  [PAGE_TRANSITION.forward]: PAGE_TRANSITION.forward,
  [PAGE_TRANSITION.back]: PAGE_TRANSITION.back,
  [PAGE_TRANSITION.fade]: PAGE_TRANSITION.fade,
  // 種類の付かない遷移（検索フォームの送信やブラウザの戻る操作）も穏やかに切り替える。
  default: PAGE_TRANSITION.fade,
};

type PageTransitionProps = {
  children: ReactNode;
};

/**
 * ページの本文を遷移のたびに入れ替えてアニメーションさせる。
 *
 * パスをkeyにして、パスが変わったときだけ古い本文が出ていき新しい本文が入ってくるようにする。
 * 検索条件だけが変わる並び替えや、同じ画面での再読み込みでは動かさない。
 * `default="none"` は、フォームの送信のような画面内の更新でアニメーションさせないため。
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();

  return (
    <AppViewTransition
      key={pathname}
      enter={PAGE_ANIMATIONS}
      exit={PAGE_ANIMATIONS}
      default="none"
    >
      {children}
    </AppViewTransition>
  );
}
