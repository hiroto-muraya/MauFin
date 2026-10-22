"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  APP_ROUTES,
  matchesRoutePrefix,
  PUBLIC_ROUTE_PREFIXES,
} from "@/config/navigation";
import { HOME_MOUNTAIN_TRANSITION_NAME } from "@/config/transitions";

/**
 * 山のあしらいを置く画面かどうか。
 *
 * ホーム画面は山そのものを描くため置かない。ログイン・新規登録は空の背景を全面に敷いており、
 * あしらいが隠れるうえ、隠れていても遷移の間だけ山が浮き出てしまうため置かない。
 */
export function showsMountainAccent(pathname: string): boolean {
  return (
    pathname !== APP_ROUTES.home &&
    !matchesRoutePrefix(pathname, PUBLIC_ROUTE_PREFIXES)
  );
}

/**
 * 画面の右下に見切れて残る山のあしらい。
 *
 * ホーム画面の手前の山と同じ遷移名を持ち、ホームから離れると山が右へ退いてこの形になる。
 * 本文の後ろに敷くため、各画面の `main` は背景色を持たない（背景色は `html` が持つ）。
 * 縦横比はホームの山と揃える。揃っていないと、遷移の途中で山が伸び縮みして見える。
 *
 * 画像は元の山の左右に裾野を描き足したもの（幅の1/4ずつ）。左の裾野が画面に収まり、
 * 元の山の右側が画面の外へ見切れるように置く。稜線が下端まで下りきるため、
 * 左端が縦の直線で切れて見えることがない。
 * `--accent-w` は元の山1枚分の幅。スマホでも左の裾野が画面からはみ出さないよう上限を設ける。
 */
export function MountainAccent() {
  const pathname = usePathname();

  if (!showsMountainAccent(pathname)) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      style={{ viewTransitionName: HOME_MOUNTAIN_TRANSITION_NAME }}
      className="pointer-events-none fixed right-0 bottom-0 -z-10 aspect-[2880/512] w-[calc(2*var(--accent-w))] translate-x-[47.5%] opacity-35 [--accent-w:min(max(70vw,40rem),90vw)] print:hidden"
    >
      <Image
        src="/home/maufin_front_mountain_wide.png"
        alt=""
        fill
        sizes="min(max(140vw, 80rem), 180vw)"
        className="object-cover object-top"
      />
    </div>
  );
}
