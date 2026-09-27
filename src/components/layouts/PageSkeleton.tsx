import { AppViewTransition } from "@/components/transitions/AppViewTransition";
import { cn } from "@/lib/cn";

const barStyles = "bg-content-inverse/20";

/** 1枚のカードに並べる行の幅。実際の画面の見出し・本文・補足の並びに寄せる。 */
const CARD_ROW_WIDTHS = ["w-24", "w-48", "w-full", "w-3/4"] as const;

type PageSkeletonProps = {
  /** 読み上げで伝える、何を読み込んでいるか。 */
  label: string;
  /** 並べるカードの枚数。実際の画面の区画の数に揃えると、切り替わりで配置が跳ねない。 */
  cardCount: number;
};

/**
 * 画面の取得中に出す骨組み。
 *
 * 遷移直後から画面の形を見せ、押したのに何も起きないように見えないようにする。
 * 本文が届いたら、骨組みは沈みながら消えて本文へ道を譲る（globals.css の skeleton-exit）。
 */
export function PageSkeleton({ label, cardCount }: PageSkeletonProps) {
  const cardKeys = Array.from(
    { length: cardCount },
    (_, index) => `skeleton-card-${index}`,
  );

  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <AppViewTransition exit="skeleton-exit" default="none">
        <div
          className="mx-auto flex w-full max-w-2xl animate-pulse flex-col gap-6 motion-reduce:animate-none"
          aria-hidden="true"
        >
          <div className="flex flex-col gap-2">
            <div className={cn("h-8 w-40", barStyles)} />
            <div className={cn("h-4 w-64 max-w-full", barStyles)} />
          </div>

          {cardKeys.map((key) => (
            <div
              key={key}
              className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
            >
              {CARD_ROW_WIDTHS.map((width) => (
                <div key={width} className={cn("h-4", width, barStyles)} />
              ))}
            </div>
          ))}
        </div>
      </AppViewTransition>

      {/* <output> は暗黙で role="status" を持つ。 */}
      <output className="sr-only">{label}</output>
    </main>
  );
}
