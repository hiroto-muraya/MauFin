import type { MountainDetailFailure } from "@/lib/mountains/types";

/** 検索処理が失敗したときに画面へ出す文言。Supabaseの生のエラーは内部情報を含むため出さない。 */
export const MOUNTAIN_SEARCH_ERROR_MESSAGE =
  "山の取得に失敗しました。時間をおいてお試しください。";

/** 検索結果が0件のときの文言。仕様書の「No Results」を日本語で表現したもの。 */
export const MOUNTAIN_EMPTY_HEADING = "条件に合う山が見つかりませんでした";

export const MOUNTAIN_EMPTY_DESCRIPTION =
  "地域や難易度の指定を減らすと見つかることがあります。";

/**
 * 山1件の取得が失敗した理由ごとの文言。
 * 検索と同じく、Supabaseの生のエラーは画面にもAPIの応答にも出さない。
 */
export const MOUNTAIN_DETAIL_MESSAGES = {
  invalidId: "山のURLが正しくありません。",
  notFound: "指定された山は見つかりませんでした。",
  unavailable: MOUNTAIN_SEARCH_ERROR_MESSAGE,
} as const satisfies Record<MountainDetailFailure, string>;

/** 詳細画面で、DBに値が入っていない項目に出す文言。 */
export const MOUNTAIN_UNREGISTERED_TEXT = "未登録";

/**
 * 写真を出せないときの文言。
 * 未登録のときと、登録されたURLを読み込めなかったときの両方で使うため、
 * 「未登録」とは言い切らない。
 */
export const MOUNTAIN_NO_PHOTO_TEXT = "写真はまだありません";
