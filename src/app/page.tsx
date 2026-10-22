import { Antonio } from "next/font/google";
import Image from "next/image";
import { AppIcon } from "@/components/icons";
import { AppLink } from "@/components/ui/AppLink";
import { HOME_ACTIONS } from "@/config/navigation";
import {
  HOME_MOUNTAIN_TRANSITION_NAME,
  HOME_SKY_TRANSITION_NAME,
} from "@/config/transitions";
import { cn } from "@/lib/cn";

const antonio = Antonio({
  subsets: ["latin"],
  display: "swap",
});

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/*
        空と山は遷移名を持たせて本文から切り離す。他の画面へ移るとき、空はその場で消え、
        山は右へ退いて画面右端のあしらい（MountainAccent）になる。
        下地の色も空の側に持たせる。本文の側に残すと、遷移の間だけ山の手前を塞いでしまう。
      */}
      <div
        className="pointer-events-none absolute inset-0 z-0 animate-sky-reveal bg-home-canvas motion-reduce:animate-none"
        style={{ viewTransitionName: HOME_SKY_TRANSITION_NAME }}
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
      </div>

      <h1
        className={cn(
          "absolute top-1/2 left-1/2 z-1 m-0 -translate-x-1/2 -translate-y-1/2",
          "animate-brand-in text-[clamp(3.5rem,12vw,8.5rem)] leading-none font-bold tracking-[0.04em] text-content-inverse",
          "motion-reduce:animate-none",
          antonio.className,
        )}
      >
        MauFin
      </h1>

      <div
        className={cn(
          "pointer-events-none absolute top-1/2 left-1/2 z-2 -translate-x-1/2",
          // 左右に裾野を描き足した画像（元の2倍の幅）を中央に置く。元の山は従来どおり
          // 画面幅いっぱいに出て、描き足した裾野は画面の外に隠れる。裾野は他の画面へ移り、
          // 右端のあしらいになったときに見える。
          "aspect-[2880/512] w-[calc(2*max(100%,50dvh*1440/512))]",
          "animate-mountain-reveal motion-reduce:animate-none",
        )}
        style={{ viewTransitionName: HOME_MOUNTAIN_TRANSITION_NAME }}
        aria-hidden="true"
      >
        <Image
          src="/home/maufin_front_mountain_wide.png"
          alt=""
          fill
          priority
          sizes="200vw"
          className="object-cover object-top"
        />
      </div>

      <nav
        className="absolute bottom-2 left-3 z-3 flex flex-col gap-3 sm:bottom-4 sm:left-4 sm:flex-row sm:gap-4 lg:left-6"
        aria-label="登山メニュー"
      >
        {HOME_ACTIONS.map((action) => (
          <AppLink
            key={action.href}
            href={action.href}
            variant={action.linkVariant}
          >
            <span className="flex items-center gap-3">
              <AppIcon name={action.icon} size="xl" />
              <span className="flex flex-col gap-1">
                <span className="text-lg leading-tight font-bold">
                  {action.title}
                </span>
                <span className="text-sm leading-tight text-content-inverse/90">
                  {action.description}
                </span>
              </span>
            </span>
            <AppIcon name="arrowRight" size="md" />
          </AppLink>
        ))}
      </nav>
    </main>
  );
}
