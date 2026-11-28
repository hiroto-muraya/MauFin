/**
 * 登山候補に加えた結果。
 * 他の画面と同じく、例外ではなく戻り値でエラーを表現する。
 */
export type MountainCandidateAddResult =
  | { ok: true }
  | { ok: false; message: string };
