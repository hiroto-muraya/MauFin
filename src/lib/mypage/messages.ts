/** 認証切れ。どの一覧でも、再ログインすれば解決することを伝える。 */
const UNAUTHENTICATED =
  "ログインの有効期限が切れている可能性があります。ログインし直してください。";

/**
 * 一覧ごとの文言。
 * 取得の失敗はAPIがDBの生のエラーを返すことがあるため、画面には出さずこれに置き換える。
 */
export const MY_CANDIDATE_MESSAGES = {
  unauthenticated: UNAUTHENTICATED,
  unavailable: "登山候補の取得に失敗しました。時間をおいてお試しください。",
  empty: "登山候補はまだありません。",
} as const;

export const MY_PLAN_MESSAGES = {
  unauthenticated: UNAUTHENTICATED,
  unavailable: "登山計画の取得に失敗しました。時間をおいてお試しください。",
  empty:
    "登録した登山計画はまだありません。山を探して、詳細画面から計画を作成してください。",
} as const;

export const MY_RECORD_MESSAGES = {
  unauthenticated: UNAUTHENTICATED,
  unavailable: "登山記録の取得に失敗しました。時間をおいてお試しください。",
  empty: "登録した登山記録はまだありません。",
} as const;

/** 登山候補を外すときの文言。 */
export const MY_CANDIDATE_DELETE_MESSAGES = {
  unauthenticated: UNAUTHENTICATED,
  unavailable: "登山候補を外せませんでした。時間をおいてお試しください。",
  /** 外せたことの通知。行ごと消えるため、何が起きたかを言葉でも伝える。 */
  deleted: (mountainName: string) =>
    `${mountainName}を登山候補から外しました。`,
} as const;

/** 山が消されて名前が取れないときに出す文言。 */
export const MOUNTAIN_NAME_MISSING_TEXT = "山の情報がありません";

/** 登山記録で山名を入力しなかったときに出す文言。 */
export const RECORD_MOUNTAIN_NAME_EMPTY_TEXT = "山名の記録なし";
