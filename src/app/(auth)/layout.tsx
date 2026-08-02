import Image from "next/image";
import type { ReactNode } from "react";

/**
 * ログイン画面・新規登録画面の共通レイアウト。
 * ホーム画面と同じ空の背景を敷き、その上にフォームカードを重ねる。
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-home-canvas px-4 pt-24 pb-12">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <Image
          src="/home/maufin_back_sky.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-scrim/45" />
      </div>

      <div className="relative z-1 w-full max-w-md border-ui border-content-inverse/20 bg-surface-inverse/85 p-6 backdrop-blur-sm sm:p-8">
        {children}
      </div>
    </main>
  );
}
