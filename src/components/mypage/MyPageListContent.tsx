import type { ReactNode } from "react";
import { AppAlert } from "@/components/ui/AppAlert";
import type { MyPageListResult } from "@/lib/mypage/types";

/** 空・読み込み中の表示に使う枠。一覧の1件と同じ見た目にして、切り替わりで形が跳ねないようにする。 */
export const LIST_PANEL_STYLES =
  "border-ui border-content-inverse/20 bg-surface-inverse/65 p-4";

type MyPageListContentProps<T> = {
  /** 取得の結果。まだ届いていなければnull。 */
  result: MyPageListResult<T> | null;
  /** 読み込み中に読み上げる、何を読み込んでいるか。 */
  loadingLabel: string;
  /** 1件も無いときに出す内容。次に何をすればよいかの導線も含める。 */
  empty: ReactNode;
  children: (items: T[]) => ReactNode;
};

/**
 * マイページの一覧の中身。読み込み中・失敗・空・一覧の4つの状態を出し分ける。
 * 3つの一覧で状態の見せ方を揃えるため、一覧ごとには書かない。
 */
export function MyPageListContent<T>({
  result,
  loadingLabel,
  empty,
  children,
}: MyPageListContentProps<T>) {
  if (result === null) {
    return (
      <output
        aria-busy="true"
        className={`${LIST_PANEL_STYLES} block animate-pulse text-sm text-content-inverse/70 motion-reduce:animate-none`}
      >
        {loadingLabel}
      </output>
    );
  }

  if (!result.ok) {
    return <AppAlert tone="danger">{result.message}</AppAlert>;
  }

  if (result.items.length === 0) {
    return (
      <div
        className={`${LIST_PANEL_STYLES} flex flex-col gap-3 text-sm leading-relaxed text-content-inverse/85`}
      >
        {empty}
      </div>
    );
  }

  return children(result.items);
}
