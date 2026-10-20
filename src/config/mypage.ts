/**
 * マイページの一覧の並び（仕様書10）。
 * 3つの一覧をタブで切り替える。並び順は仕様書の節の順に揃える。
 */
export const MYPAGE_TABS = [
  { key: "candidates", label: "登山候補" },
  { key: "plans", label: "登山計画" },
  { key: "records", label: "登山記録" },
] as const;

export type MyPageTab = (typeof MYPAGE_TABS)[number]["key"];

/** URLで一覧が指定されていない、または知らない値のときに開く一覧。 */
export const DEFAULT_MYPAGE_TAB: MyPageTab = "candidates";

export function isMyPageTab(value: string): value is MyPageTab {
  return MYPAGE_TABS.some((tab) => tab.key === value);
}
