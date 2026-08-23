/** 検索処理が失敗したときに画面へ出す文言。Supabaseの生のエラーは内部情報を含むため出さない。 */
export const MOUNTAIN_SEARCH_ERROR_MESSAGE =
  "山の取得に失敗しました。時間をおいてお試しください。";

/** 検索結果が0件のときの文言。仕様書の「No Results」を日本語で表現したもの。 */
export const MOUNTAIN_EMPTY_HEADING = "条件に合う山が見つかりませんでした";

export const MOUNTAIN_EMPTY_DESCRIPTION =
  "地域や難易度の指定を減らすと見つかることがあります。";
