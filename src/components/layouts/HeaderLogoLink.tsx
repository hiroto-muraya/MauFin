"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { type MouseEvent, useRef } from "react";
import { AppLink } from "@/components/ui/AppLink";

/** 新規登録の入口が開くまでに必要な連続タップ数。 */
export const SECRET_TAP_COUNT = 5;
/** 「連続」とみなす、タップとタップの間隔の上限(ミリ秒)。 */
export const SECRET_TAP_INTERVAL_MS = 2000;

export type TapState = { count: number; lastAt: number };

/**
 * 1回のタップを数える。前回から間隔が空きすぎていれば数え直す。
 * 規定回数に達したら opened を true にして、数え直しの状態を返す。
 */
export function registerTap(
  state: TapState,
  now: number,
): { state: TapState; opened: boolean } {
  const count =
    state.count > 0 && now - state.lastAt <= SECRET_TAP_INTERVAL_MS
      ? state.count + 1
      : 1;

  if (count >= SECRET_TAP_COUNT) {
    return { state: { count: 0, lastAt: 0 }, opened: true };
  }
  return { state: { count, lastAt: now }, opened: false };
}

type HeaderLogoLinkProps = {
  /** ロゴ(通常のリンク)の遷移先。 */
  href: string;
  /**
   * 連続タップで開く新規登録画面のURL。
   * 指定しない場合(新規登録が無効・ログイン済み)は、ふつうのリンクとして動く。
   */
  signUpHref?: string;
};

/**
 * ヘッダー左上のロゴ。新規登録が有効な環境では、連続で5回タップすると新規登録画面へ進む。
 * 見た目や読み上げには出さない隠し導線で、正しい招待コードがなければ登録できない
 * (検査はSupabaseの Before User Created フックが行う)。
 */
export function HeaderLogoLink({ href, signUpHref }: HeaderLogoLinkProps) {
  const router = useRouter();
  const tapState = useRef<TapState>({ count: 0, lastAt: 0 });

  // リンク自身より先に捕まえ、5回目だけ通常の遷移を止めて新規登録画面へ送る。
  function handleClickCapture(event: MouseEvent<HTMLElement>) {
    if (signUpHref === undefined) {
      return;
    }

    const result = registerTap(tapState.current, Date.now());
    tapState.current = result.state;

    if (result.opened) {
      event.preventDefault();
      event.stopPropagation();
      router.push(signUpHref);
    }
  }

  return (
    <span className="contents" onClickCapture={handleClickCapture}>
      <AppLink href={href} aria-label="MauFin ホーム" variant="brand">
        <Image
          src="/logo-transparent.svg"
          alt="MauFin"
          width={64}
          height={32}
          priority
        />
      </AppLink>
    </span>
  );
}
