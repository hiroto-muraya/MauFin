import { PLAN_TIME_ZONE } from "@/config/plans";

/** `<input type="date">` が受け付ける形式。 */
export const PLAN_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 日付を `YYYY-MM-DD` へ変換する。
 *
 * `toISOString()` はUTCへ寄せてしまい、日本時間の朝9時より前が前日になる。
 * 時間帯を明示して整形し、サーバーとクライアントのどちらで呼んでも同じ値にする。
 */
export function toPlanDateValue(
  date: Date,
  timeZone: string = PLAN_TIME_ZONE,
): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const find = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${find("year")}-${find("month")}-${find("day")}`;
}

/** 登山計画上の「本日」。過去日の判定と、登山日時の初期値に使う。 */
export function todayPlanDate(): string {
  return toPlanDateValue(new Date());
}

/**
 * `YYYY-MM-DD` を一覧に出す日付へ整形する。
 * Dateへ戻すと時間帯によって前後の日にずれるため、文字列のまま組み立てる。
 */
export function formatPlanDate(planDate: string): string {
  if (!PLAN_DATE_PATTERN.test(planDate)) {
    return planDate;
  }

  const [year, month, day] = planDate.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}
