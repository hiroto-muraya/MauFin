/** フォーム全体に出す文言。 */
export const CLIMB_PLAN_MESSAGES = {
  /** 登録できたときの通知。仕様書7-2の通り画面は遷移しないため、行き先だけ伝える。 */
  created: "登山計画を登録しました。マイページの登山計画一覧から確認できます。",
  /**
   * 登録に失敗したときの文言。
   * APIはサーバー側の失敗でDBの生のエラーを返すことがあるため、画面には出さずこれに置き換える。
   */
  unavailable: "登山計画の登録に失敗しました。時間をおいてお試しください。",
  /** 認証切れ。再ログインすれば解決することを伝える。 */
  unauthenticated:
    "ログインの有効期限が切れている可能性があります。ログインし直してから登録してください。",
  /** 登る山が特定できないとき。仕様書7-1の「山詳細画面から自動的に引き継ぐ」が満たせない状態。 */
  mountainRequired:
    "登る山が決まっていません。山を検索して詳細画面から作成してください。",
} as const;

/** 項目ごとの文言。react-aria の `Form validationErrors` へ入力名をキーにして配る。 */
export const CLIMB_PLAN_FIELD_MESSAGES = {
  plannedDateRequired: "登山日時を入力してください",
  plannedDateInvalid: "登山日時は日付で入力してください",
  plannedDatePast: "登山日時は本日以降の日付を選んでください",
  accommodationPlaceRequired: "宿泊する場合は宿泊場所を入力してください",
  timeInvalid: "予定時刻は選択肢から選んでください",
} as const;
