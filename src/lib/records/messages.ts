import { PHOTO_MAX_COUNT, PHOTO_MAX_TOTAL_BYTES } from "@/config/records";

/** 登山記録画面のフォーム全体に出す文言。 */
export const CLIMB_RECORD_MESSAGES = {
  /** 登録できたときの通知。仕様書9-2の通り画面は遷移しないため、行き先と続けて登録できることを伝える。 */
  created:
    "登山記録を登録しました。マイページの登山記録一覧から確認できます。続けて別の記録も登録できます。",
  /**
   * 登録に失敗したときの文言。
   * APIはサーバー側の失敗でDBやStorageの生のエラーを返すため、画面には出さずこれに置き換える。
   */
  unavailable: "登山記録の登録に失敗しました。時間をおいてお試しください。",
  unauthenticated:
    "ログインの有効期限が切れている可能性があります。ログインし直してから登録してください。",
} as const;

/** 項目ごとの文言。react-aria の `Form validationErrors` へ入力名をキーにして配る。 */
export const CLIMB_RECORD_FIELD_MESSAGES = {
  mountainRequired: "登った山を選んでください",
  climbedDateRequired: "登山日を入力してください",
  climbedDateInvalid: "登山日は日付で入力してください",
  climbedDateFuture: "登山日は本日以前の日付を選んでください",
  weatherRequired: "天候を選んでください",
  photosRequired: "写真を1枚以上選んでください",
  photosInvalidType: "写真には画像ファイルを選んでください",
  photosTooMany: `写真は${PHOTO_MAX_COUNT}枚まで選べます`,
  photosTooLarge: `写真の合計サイズは${PHOTO_MAX_TOTAL_BYTES / 1024 / 1024}MB以下にしてください`,
} as const;

/** 写真の入力欄に出す案内。選んだ時点で縮小や変換をするため、その結果もここで伝える。 */
export const CLIMB_RECORD_PHOTO_MESSAGES = {
  hint: `写真は${PHOTO_MAX_COUNT}枚まで選べます。送る前に自動で縮小します`,
  processing: "写真を変換・縮小しています…",
  skipped: (count: number) =>
    `写真は${PHOTO_MAX_COUNT}枚までのため、${count}枚は追加していません`,
  failed: (names: readonly string[]) =>
    `${names.join("、")}を読み込めませんでした。別の写真を選んでください`,
} as const;
