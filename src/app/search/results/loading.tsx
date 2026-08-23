import { cn } from "@/lib/cn";

const SKELETON_CARD_COUNT = 3;
const SKELETON_CARD_KEYS = Array.from(
  { length: SKELETON_CARD_COUNT },
  (_, index) => `skeleton-${index}`,
);

const barStyles = "bg-content-inverse/20";

/**
 * 検索実行中に表示する骨組み。
 * next/form はクライアント遷移のため、これが無いと検索ボタンを押してから
 * 一覧が届くまで検索画面が固まったように見える。
 */
export default function SearchResultsLoading() {
  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <div
        className="mx-auto flex w-full max-w-2xl animate-pulse flex-col gap-6 motion-reduce:animate-none"
        aria-hidden="true"
      >
        <div className="flex flex-col gap-2">
          <div className={cn("h-8 w-40", barStyles)} />
          <div className={cn("h-4 w-56", barStyles)} />
        </div>

        <ul className="flex flex-col gap-3">
          {SKELETON_CARD_KEYS.map((key) => (
            <li
              key={key}
              className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
            >
              <div className={cn("h-4 w-20", barStyles)} />
              <div className={cn("h-6 w-40", barStyles)} />
              <div className={cn("h-4 w-52", barStyles)} />
              <div className={cn("h-4 w-full", barStyles)} />
            </li>
          ))}
        </ul>
      </div>

      {/* <output> は暗黙で role="status" を持つ。 */}
      <output className="sr-only">山を検索しています</output>
    </main>
  );
}
