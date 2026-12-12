import { formatPlanDate, toPlanDateValue } from "@/lib/plans/date";

/**
 * 候補に加えた日時（タイムスタンプ）を、一覧に出す日付へ整形する。
 *
 * DBの時刻はUTCで返るため、日付だけを切り出すと日本時間の朝9時より前が前日になる。
 * 登山日と同じ時間帯へ寄せてから日付にする。読めない値はそのまま返す。
 */
export function formatAddedDate(timestamp: string): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return formatPlanDate(toPlanDateValue(date));
}
