/**
 * 山検索で使う選択肢の定義。
 * 検索フォーム（クライアント）と検索処理（サーバー）の両方から参照するため、
 * `server-only` は付けない。
 */

/** 「指定なし」を表すURLパラメータ値。allowlistに含めないことで未指定として解釈される。 */
export const UNSPECIFIED_VALUE = "any";

/**
 * 地域の選択肢。DBのregion列と突き合わせるため、都道府県の正式名称で持つ。
 * mountainsに1件も無い県も選択できるため、0件の結果は日常的に発生する。
 */
export const PREFECTURES = [
  "北海道",
  "青森県",
  "岩手県",
  "宮城県",
  "秋田県",
  "山形県",
  "福島県",
  "茨城県",
  "栃木県",
  "群馬県",
  "埼玉県",
  "千葉県",
  "東京都",
  "神奈川県",
  "新潟県",
  "富山県",
  "石川県",
  "福井県",
  "山梨県",
  "長野県",
  "岐阜県",
  "静岡県",
  "愛知県",
  "三重県",
  "滋賀県",
  "京都府",
  "大阪府",
  "兵庫県",
  "奈良県",
  "和歌山県",
  "鳥取県",
  "島根県",
  "岡山県",
  "広島県",
  "山口県",
  "徳島県",
  "香川県",
  "愛媛県",
  "高知県",
  "福岡県",
  "佐賀県",
  "長崎県",
  "熊本県",
  "大分県",
  "宮崎県",
  "鹿児島県",
  "沖縄県",
] as const;

export type Prefecture = (typeof PREFECTURES)[number];

/** 難易度。配列の並び順がそのまま難易度の昇順を表す。 */
export const DIFFICULTIES = ["初級", "中級", "上級"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

/** 標高の絞り込み範囲。境界値は既存APIの挙動をそのまま引き継ぐ。 */
export const ELEVATION_RANGES = {
  under1000: { label: "1000m未満", min: undefined, max: 999 },
  "1000to2000": { label: "1000〜2000m", min: 1000, max: 2000 },
  over2000: { label: "2000m以上", min: 2001, max: undefined },
} as const satisfies Record<
  string,
  { label: string; min: number | undefined; max: number | undefined }
>;

export type ElevationRangeKey = keyof typeof ELEVATION_RANGES;

export const ELEVATION_RANGE_KEYS = Object.keys(
  ELEVATION_RANGES,
) as ElevationRangeKey[];

/** 並び替えの選択肢。標高は既存APIに合わせて昇順のみ扱う。 */
export const SORT_OPTIONS = [
  { value: "name", label: "山名順", icon: "sortName" },
  { value: "elevation", label: "標高が低い順", icon: "height" },
  { value: "difficulty", label: "難易度順", icon: "star" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortKey = "name";

/**
 * 日帰り可否の選択肢。
 * 他の項目は「未選択=全選択」だが、この項目だけは仕様上の初期値が「日帰り可」なので、
 * 全件を見たい場合に選ぶ「指定なし」を明示的に用意する。
 */
export const DAY_TRIP_OPTIONS = [
  { value: UNSPECIFIED_VALUE, label: "指定なし" },
  { value: "true", label: "日帰り可" },
  { value: "false", label: "日帰り不可" },
] as const;

/** 検索フォームで最初に選択されている日帰り可否。 */
export const DEFAULT_DAY_TRIP_FORM_VALUE = "true";

export function isPrefecture(value: string): value is Prefecture {
  return (PREFECTURES as readonly string[]).includes(value);
}

export function isDifficulty(value: string): value is Difficulty {
  return (DIFFICULTIES as readonly string[]).includes(value);
}

export function isElevationRangeKey(value: string): value is ElevationRangeKey {
  return Object.hasOwn(ELEVATION_RANGES, value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value);
}

/**
 * 難易度の並び順。difficulty列はcharacter varyingでCHECK制約が無く、
 * 想定外の値が入りうる。その場合に比較結果がNaNになって並び順全体が壊れないよう、
 * 未知の値は必ず末尾へ送る。
 */
export function difficultyRank(difficulty: string): number {
  const index = (DIFFICULTIES as readonly string[]).indexOf(difficulty);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

/** 難易度を★の並びに変換する。未知の値は☆のみになる。 */
export function difficultyStars(difficulty: string): string {
  const index = (DIFFICULTIES as readonly string[]).indexOf(difficulty);
  const filled = index + 1;
  return "★".repeat(filled) + "☆".repeat(DIFFICULTIES.length - filled);
}
