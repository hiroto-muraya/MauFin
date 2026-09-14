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
