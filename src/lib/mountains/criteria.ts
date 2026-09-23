import {
  DEFAULT_DAY_TRIP_FORM_VALUE,
  DEFAULT_SORT,
  isDifficulty,
  isElevationRangeKey,
  isPrefecture,
  isSortKey,
  type SortKey,
  UNSPECIFIED_VALUE,
} from "@/config/mountains";
import type { SearchCriteria } from "@/lib/mountains/types";

/**
 * 検索フォームのinput名。URLパラメータ名でもあり、既存の `/api/mountains` の
 * パラメータ名と一致させる必要がある。
 */
export const SEARCH_FIELD = {
  region: "region",
  difficulty: "difficulty",
  elevation: "elevation",
  dayTrip: "day_trip",
  sort: "sort",
} as const;

/** Next.jsのsearchParamsとURLSearchParamsの双方を受けられる形。 */
export type SearchParamsInput = Record<string, string | string[] | undefined>;

export function toSearchParamsInput(
  params: URLSearchParams,
): SearchParamsInput {
  return Object.fromEntries(params);
}

/** URLパラメータを1つ読み出す。検索条件以外の画面（登山計画画面など）からも使う。 */
export function readSearchParam(input: SearchParamsInput, key: string): string {
  const value = input[key];
  if (typeof value === "string") {
    return value;
  }
  // 同じキーが複数回渡された場合は先頭だけを採用する。
  return Array.isArray(value) ? (value[0] ?? "") : "";
}

/**
 * URLパラメータを検索条件へ正規化する。
 * 既知の値でないものはすべて「未指定」に落とし、項目ごとに挙動が割れないようにする。
 */
export function parseSearchCriteria(input: SearchParamsInput): SearchCriteria {
  const region = readSearchParam(input, SEARCH_FIELD.region);
  const difficulty = readSearchParam(input, SEARCH_FIELD.difficulty);
  const elevation = readSearchParam(input, SEARCH_FIELD.elevation);
  const dayTrip = readSearchParam(input, SEARCH_FIELD.dayTrip);
  const sort = readSearchParam(input, SEARCH_FIELD.sort);

  return {
    region: isPrefecture(region) ? region : null,
    difficulty: isDifficulty(difficulty) ? difficulty : null,
    elevation: isElevationRangeKey(elevation) ? elevation : null,
    dayTrip: dayTrip === "true" ? true : dayTrip === "false" ? false : null,
    sort: isSortKey(sort) ? sort : DEFAULT_SORT,
  };
}

/**
 * 検索条件をURLパラメータへ戻す。並び替えリンクと「検索条件を変える」導線で使う。
 *
 * 日帰り可否だけは未指定でも必ず出力する。検索フォームの初期値が「日帰り可」のため、
 * 「指定なし」をURLから落とすと検索画面へ戻った時に初期値へ巻き戻ってしまう。
 */
export function toSearchParams(criteria: SearchCriteria): URLSearchParams {
  const params = new URLSearchParams();

  if (criteria.region !== null) {
    params.set(SEARCH_FIELD.region, criteria.region);
  }
  if (criteria.difficulty !== null) {
    params.set(SEARCH_FIELD.difficulty, criteria.difficulty);
  }
  if (criteria.elevation !== null) {
    params.set(SEARCH_FIELD.elevation, criteria.elevation);
  }
  params.set(
    SEARCH_FIELD.dayTrip,
    criteria.dayTrip === null ? UNSPECIFIED_VALUE : String(criteria.dayTrip),
  );
  params.set(SEARCH_FIELD.sort, criteria.sort);

  return params;
}

/** 並び替えだけを差し替えたURLパラメータ。 */
export function toSearchParamsWithSort(
  criteria: SearchCriteria,
  sort: SortKey,
): URLSearchParams {
  return toSearchParams({ ...criteria, sort });
}

/** 検索フォームの初期選択値。Selectのキーに渡すため、nullではなく文字列で持つ。 */
export type SearchFormValues = {
  region: string;
  difficulty: string;
  elevation: string;
  dayTrip: string;
  sort: SortKey;
};

/**
 * URLパラメータから検索フォームの初期値を組み立てる。
 *
 * 日帰り可否は「URLに無い（＝検索画面を直接開いた）」と
 * 「URLで指定なしが選ばれている」を区別する必要があるため、
 * 正規化後の条件ではなく生のパラメータの有無で判定する。
 */
export function toFormValues(input: SearchParamsInput): SearchFormValues {
  const criteria = parseSearchCriteria(input);
  const hasDayTripParam =
    readSearchParam(input, SEARCH_FIELD.dayTrip).length > 0;

  return {
    region: criteria.region ?? UNSPECIFIED_VALUE,
    difficulty: criteria.difficulty ?? UNSPECIFIED_VALUE,
    elevation: criteria.elevation ?? UNSPECIFIED_VALUE,
    dayTrip: hasDayTripParam
      ? (criteria.dayTrip?.toString() ?? UNSPECIFIED_VALUE)
      : DEFAULT_DAY_TRIP_FORM_VALUE,
    sort: criteria.sort,
  };
}
