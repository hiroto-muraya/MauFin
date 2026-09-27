import type { ClimbPlanDocumentSourceFailure } from "@/lib/plans/types";

/** フォーム全体に出す文言。 */
export const CLIMB_PLAN_MESSAGES = {
  /** 登録できたときの通知。仕様書7-2の通り画面は遷移しないため、行き先だけ伝える。 */
  created: "登山計画を登録しました。このページ下部の一覧から確認できます。",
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

/** 登山計画書画面のフォーム全体に出す文言。 */
export const CLIMB_PLAN_DOCUMENT_MESSAGES = {
  /** 保存できたときの通知。PDF保存へ進めることも伝える。 */
  saved: "登山計画書を保存しました。「PDF保存」から印刷用のPDFを作成できます。",
  /** 保存に失敗したときの文言。APIが返すDBの生のエラーは画面に出さずこれに置き換える。 */
  unavailable: "登山計画書の保存に失敗しました。時間をおいてお試しください。",
  unauthenticated:
    "ログインの有効期限が切れている可能性があります。ログインし直してから保存してください。",
  /** PDF保存の前に、保存済みの内容しかPDFにならないことを伝える。 */
  printHint:
    "PDFには保存済みの内容が載ります。変更した場合は先に保存してください。",
} as const;

/**
 * 計画書画面の元データが取れなかった理由ごとの文言。
 * 他人の計画は存在を明かさないため、「見つからない」と同じ文言にする。
 */
export const CLIMB_PLAN_DOCUMENT_SOURCE_MESSAGES = {
  invalidId: "登山計画のURLが正しくありません。",
  notFound: "指定された登山計画は見つかりませんでした。",
  unavailable: "登山計画の取得に失敗しました。時間をおいてお試しください。",
} as const satisfies Record<ClimbPlanDocumentSourceFailure, string>;

/** 登山計画書の項目ごとの文言。 */
export const CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES = {
  climberNameRequired: "登山者の氏名を入力してください",
  contactPhoneRequired: "連絡先の電話番号を入力してください",
  emergencyContactRequired: "緊急連絡先を入力してください",
} as const;

/** 登山計画一覧の文言。 */
export const CLIMB_PLAN_LIST_MESSAGES = {
  empty:
    "登録した登山計画はまだありません。山を探して、詳細画面から計画を作成してください。",
  /** Supabaseの生のエラーは内部情報を含むため出さない。 */
  unavailable: "登山計画の取得に失敗しました。時間をおいてお試しください。",
} as const;
