/**
 * climb_plansテーブルの1行。登山計画登録APIが登録結果として返す。
 *
 * 時刻と宿泊場所はDB側でnullを許しているため、未入力のまま登録できる。
 */
export type ClimbPlan = {
  id: number;
  user_id: string;
  mountain_id: number;
  planned_date: string;
  route_text: string;
  accommodation_flag: boolean;
  accommodation_place: string | null;
  members: string | null;
  summit_time: string | null;
  descent_time: string | null;
  gear_text: string | null;
};

/** 登山計画登録APIへ送る本文。キー名はAPIの受け取り方に合わせる。 */
export type ClimbPlanRequest = {
  planned_date: string;
  route_text: string;
  accommodation_flag: boolean;
  accommodation_place: string | null;
  members: string | null;
  summit_time: string | null;
  descent_time: string | null;
  gear_text: string | null;
};

/**
 * 登録の結果。
 * 検索・詳細と同じく、例外ではなく戻り値でエラーを表現し、
 * 画面がフォームの中にエラーを描画できるようにする。
 */
export type ClimbPlanCreateResult =
  | { ok: true; plan: ClimbPlan }
  | { ok: false; message: string };

/**
 * climb_plan_documentsテーブルの1行。登山計画書APIが保存結果として返す。
 *
 * 計画の内容は作成時に計画から写し取り、以後は計画書側で編集する。
 * そのため計画と同じ項目を、計画とは別に持つ。
 */
export type ClimbPlanDocument = {
  id: number;
  climb_plan_id: number;
  /** 山を消しても計画書が読めるよう、作成時の山名を文字で持つ。 */
  mountain_name: string | null;
  planned_date: string;
  route_text: string | null;
  accommodation_flag: boolean;
  accommodation_place: string | null;
  members: string | null;
  summit_time: string | null;
  descent_time: string | null;
  gear_text: string | null;
  climber_name: string;
  contact_phone: string;
  emergency_contact: string;
};

/**
 * 登山計画書APIへ送る本文。
 * 計画の内容に、仕様書8-1の登山者の情報を加えたもの。
 */
export type ClimbPlanDocumentRequest = ClimbPlanRequest & {
  climber_name: string;
  contact_phone: string;
  emergency_contact: string;
};

/**
 * 計画書の保存方法。
 * APIは1計画につき1件しか作らせず、作成済みならPUTを求めるため、画面側で呼び分ける。
 */
export type ClimbPlanDocumentSaveMode = "create" | "update";

export type ClimbPlanDocumentSaveResult =
  | { ok: true; document: ClimbPlanDocument }
  | { ok: false; message: string };

/** 計画書画面の元になる計画。山名は画面の見出しと、計画書の既定値に使う。 */
export type ClimbPlanWithMountain = ClimbPlan & {
  mountains: { name: string } | null;
};

/** 計画書画面の描画に必要なもの。計画書がまだ無ければ `document` はnull。 */
export type ClimbPlanDocumentSource = {
  plan: ClimbPlanWithMountain;
  document: ClimbPlanDocument | null;
};

/**
 * 計画書画面の元データが取れなかった理由。
 * 他人の計画は存在を明かさないため、見つからない場合と区別しない。
 */
export type ClimbPlanDocumentSourceFailure =
  | "invalidId"
  | "notFound"
  | "unavailable";

export type ClimbPlanDocumentSourceResult =
  | { ok: true; source: ClimbPlanDocumentSource }
  | { ok: false; reason: ClimbPlanDocumentSourceFailure };

/** 登山計画一覧の1件。計画書を作成済みかどうかで導線の文言を変える。 */
export type ClimbPlanSummary = ClimbPlanWithMountain & {
  hasDocument: boolean;
};

/** 登山計画一覧の取得結果。検索と同じく、例外ではなく戻り値でエラーを表現する。 */
export type ClimbPlanListResult =
  | { ok: true; plans: ClimbPlanSummary[] }
  | { ok: false; message: string };
