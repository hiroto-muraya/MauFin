/** 登山候補一覧APIの1件（仕様書10-1）。山を消しても候補が残るよう、山の情報はnullを許す。 */
export type MyCandidateItem = {
  candidate_id: number;
  mountain_id: number;
  mountain_name: string | null;
  difficulty: string | null;
  /** 候補に加えた日時。タイムゾーン付きのISO 8601文字列。 */
  created_at: string;
};

/** 登山計画一覧APIの1件（仕様書10-2）。計画書の有無で導線の文言を変える。 */
export type MyPlanItem = {
  plan_id: number;
  mountain_name: string | null;
  planned_date: string;
  has_document: boolean;
};

/** 登山記録一覧APIの1件（仕様書10-3）。写真は最初に登録した1枚だけを縮小表示に使う。 */
export type MyRecordItem = {
  record_id: number;
  /** 登山記録では任意項目のため、未入力ならnull。 */
  mountain_name: string | null;
  climbed_date: string;
  weather: string;
  thumbnail_photo_url: string | null;
};

/** マイページの一覧APIが返す本文。どの一覧も `items` に並べて返す。 */
export type MyPageListBody<T> = {
  items: T[];
};

/** 一覧の取得結果。他の画面と同じく、例外ではなく戻り値でエラーを表現する。 */
export type MyPageListResult<T> =
  | { ok: true; items: T[] }
  | { ok: false; message: string };

export type MyCandidateDeleteResult =
  | { ok: true }
  | { ok: false; message: string };
