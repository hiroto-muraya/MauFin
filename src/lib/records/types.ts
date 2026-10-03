import type { Weather } from "@/config/records";

/** climb_record_photosテーブルの1行。写真の実体はSupabase Storageに置き、公開URLだけを持つ。 */
export type ClimbRecordPhoto = {
  id: number;
  climb_record_id: number;
  image_url: string;
};

/**
 * climb_recordsテーブルの1行に、登録した写真を添えたもの。
 * 登山記録APIが登録結果として返す。
 */
export type ClimbRecord = {
  id: number;
  user_id: string;
  /** 仕様書9-1で任意項目のため、未入力ならnull。 */
  mountain_name: string | null;
  climbed_date: string;
  weather: Weather;
  comment: string | null;
  photos: ClimbRecordPhoto[];
};

/**
 * 登山記録APIへ送る内容。
 * 写真を含むためJSONではなくmultipart/form-dataで送る。キー名はAPIの受け取り方に合わせる。
 */
export type ClimbRecordRequest = {
  mountain_name: string | null;
  climbed_date: string;
  weather: Weather;
  comment: string | null;
  photos: File[];
};

/** 登録の結果。登山計画と同じく、例外ではなく戻り値でエラーを表現する。 */
export type ClimbRecordCreateResult =
  | { ok: true; record: ClimbRecord }
  | { ok: false; message: string };
