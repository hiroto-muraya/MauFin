/** 登山候補に加えるときの文言。 */
export const MOUNTAIN_CANDIDATE_ADD_MESSAGES = {
  unauthenticated:
    "ログインの有効期限が切れている可能性があります。ログインし直してから追加してください。",
  /** APIはサーバー側の失敗でDBの生のエラーを返すことがあるため、画面には出さずこれに置き換える。 */
  unavailable: "登山候補に追加できませんでした。時間をおいてお試しください。",
  /** 追加できたときの通知。どこで確認できるかも伝える。 */
  added: (mountainName: string) =>
    `${mountainName}を登山候補に追加しました。マイページの登山候補から確認できます。`,
} as const;
