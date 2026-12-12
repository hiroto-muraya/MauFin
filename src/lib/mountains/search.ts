import {
  difficultyRank,
  ELEVATION_RANGES,
  type SortKey,
} from "@/config/mountains";
import { MOUNTAIN_SEARCH_ERROR_MESSAGE } from "@/lib/mountains/messages";
import type {
  Mountain,
  MountainSearchResult,
  SearchCriteria,
} from "@/lib/mountains/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function compareByName(a: Mountain, b: Mountain): number {
  return a.name.localeCompare(b.name, "ja");
}

/**
 * 並び替えの比較関数。
 *
 * 山名は五十音順にできない。DBに読み仮名を持っておらず、localeCompareは漢字の読みを
 * 解決しないため、ここでの「山名順」は照合順序に沿った並びを指す
 * （docs/spec/maufin_spec_1.md 12章の未確定事項を参照）。
 */
function compareMountains(a: Mountain, b: Mountain, sort: SortKey): number {
  if (sort === "elevation") {
    return a.elevation_m - b.elevation_m || compareByName(a, b);
  }
  if (sort === "difficulty") {
    return (
      difficultyRank(a.difficulty) - difficultyRank(b.difficulty) ||
      compareByName(a, b)
    );
  }
  return compareByName(a, b);
}

/**
 * 条件に合う山を取得する。
 * 検索画面（Server Component）と `/api/mountains` の双方から呼ばれる唯一の入口。
 */
export async function searchMountains(
  criteria: SearchCriteria,
): Promise<MountainSearchResult> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("mountains").select("*");

  if (criteria.region !== null) {
    query = query.eq("region", criteria.region);
  }
  if (criteria.difficulty !== null) {
    query = query.eq("difficulty", criteria.difficulty);
  }
  if (criteria.elevation !== null) {
    const { min, max } = ELEVATION_RANGES[criteria.elevation];
    if (min !== undefined) {
      query = query.gte("elevation_m", min);
    }
    if (max !== undefined) {
      query = query.lte("elevation_m", max);
    }
  }
  if (criteria.dayTrip !== null) {
    query = query.eq("day_trip_flag", criteria.dayTrip);
  }

  const { data, error } = await query.returns<Mountain[]>();

  if (error !== null) {
    // 画面には一般的な文言しか出さないため、原因はサーバーログにだけ残す。
    console.error("mountains の検索に失敗しました", error);
    return { ok: false, message: MOUNTAIN_SEARCH_ERROR_MESSAGE };
  }

  const mountains = [...(data ?? [])].sort((a, b) =>
    compareMountains(a, b, criteria.sort),
  );

  return { ok: true, mountains };
}
