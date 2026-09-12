import { ELEVATION_RANGES } from "@/config/mountains";
import type { SearchCriteria } from "@/lib/mountains/types";

/**
 * 標準所要時間（分）を表示用に整形する。
 * standard_time_minは目安の値なので、断定を避けて「約」を付ける。
 */
export function formatStandardTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours === 0) {
    return `約${remainder}分`;
  }
  return remainder === 0 ? `約${hours}時間` : `約${hours}時間${remainder}分`;
}

export function formatElevation(meters: number): string {
  return `${meters}m`;
}

export function formatDayTrip(dayTripFlag: boolean): string {
  return dayTripFlag ? "日帰り可" : "日帰り不可";
}

/** 適用中の検索条件を一覧画面の見出し下に並べるためのラベル。 */
export function describeCriteria(criteria: SearchCriteria): string[] {
  const labels: string[] = [];

  if (criteria.region !== null) {
    labels.push(criteria.region);
  }
  if (criteria.difficulty !== null) {
    labels.push(criteria.difficulty);
  }
  if (criteria.elevation !== null) {
    labels.push(ELEVATION_RANGES[criteria.elevation].label);
  }
  if (criteria.dayTrip !== null) {
    labels.push(formatDayTrip(criteria.dayTrip));
  }

  return labels.length === 0 ? ["条件指定なし"] : labels;
}

/**
 * DBの値をそのままリンクや画像のURLとして使ってよいか判定する。
 *
 * map_link と image_url は自由入力の列で、`javascript:` などのスキームが入りうる。
 * 詳細画面はそれをhrefやsrcへ流し込むため、http(s)以外はここで落とす。
 */
export function toSafeHttpUrl(value: string | null): string | null {
  if (value === null) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    // 相対パスや壊れた文字列。外部リンクとしては扱えない。
    return null;
  }
}
