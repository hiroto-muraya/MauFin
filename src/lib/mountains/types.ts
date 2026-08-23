import type {
  Difficulty,
  ElevationRangeKey,
  Prefecture,
  SortKey,
} from "@/config/mountains";

/**
 * mountainsテーブルの1行。
 *
 * difficultyは`Difficulty`に狭めない。DB側はcharacter varyingでCHECK制約が無く、
 * 想定外の値が実際に入りうるため、型で存在しないことにすると
 * 表示・並び替えのフォールバックが意味を失う。
 */
export type Mountain = {
  id: number;
  name: string;
  region: string;
  elevation_m: number;
  difficulty: string;
  standard_time_min: number;
  access_text: string;
  /** 一覧では未使用。山詳細画面で使う想定のため、未登録を許容して null 可としておく。 */
  image_url: string | null;
  map_link: string | null;
  description: string | null;
  route_text: string | null;
  day_trip_flag: boolean;
};

/** 正規化済みの検索条件。nullは「絞り込まない」を意味する。 */
export type SearchCriteria = {
  region: Prefecture | null;
  difficulty: Difficulty | null;
  elevation: ElevationRangeKey | null;
  dayTrip: boolean | null;
  sort: SortKey;
};

/**
 * 検索結果。例外ではなく戻り値でエラーを表現し、
 * 画面側が一覧と同じ枠内にエラーを描画できるようにする。
 */
export type MountainSearchResult =
  | { ok: true; mountains: Mountain[] }
  | { ok: false; message: string };
