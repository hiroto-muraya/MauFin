import { isPlanTime, TIME_UNSPECIFIED_VALUE } from "@/config/plans";
import { PLAN_DATE_PATTERN } from "@/lib/plans/date";
import type { ClimbPlanFormValues, FieldErrors } from "@/lib/plans/formState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import { CLIMB_PLAN_FIELD_MESSAGES } from "@/lib/plans/messages";

/**
 * 登山日時が入力されていて、日付の形をしているかだけを確かめる。
 * 過去日かどうかは見ない。登録済みの計画から作る計画書では、日付が過ぎていることもあるため。
 */
export function validatePlannedDateFormat(plannedDate: string): string | null {
  if (plannedDate.length === 0) {
    return CLIMB_PLAN_FIELD_MESSAGES.plannedDateRequired;
  }
  if (!PLAN_DATE_PATTERN.test(plannedDate)) {
    return CLIMB_PLAN_FIELD_MESSAGES.plannedDateInvalid;
  }
  return null;
}

/**
 * 登山日時を検証する。
 *
 * 日付は `YYYY-MM-DD` に揃っているため、Dateへ戻さず文字列のまま比較する。
 * Dateに通すと時間帯によって前後の日にずれ、当日を過去日と判定してしまう。
 */
export function validatePlannedDate(
  plannedDate: string,
  today: string,
): string | null {
  const formatError = validatePlannedDateFormat(plannedDate);
  if (formatError !== null) {
    return formatError;
  }
  if (plannedDate < today) {
    return CLIMB_PLAN_FIELD_MESSAGES.plannedDatePast;
  }
  return null;
}

/** 宿泊場所を検証する。仕様書7-1の通り、宿泊するときだけ必須になる。 */
export function validateAccommodationPlace(
  staysOvernight: boolean,
  accommodationPlace: string,
): string | null {
  if (staysOvernight && accommodationPlace.trim().length === 0) {
    return CLIMB_PLAN_FIELD_MESSAGES.accommodationPlaceRequired;
  }
  return null;
}

/**
 * 予定時刻を検証する。
 * 選択肢から選ぶため通常は起こらないが、APIが30分刻み以外を拒むため画面側でも確かめる。
 */
export function validatePlanTime(time: string): string | null {
  if (time === TIME_UNSPECIFIED_VALUE || time.length === 0) {
    return null;
  }
  return isPlanTime(time) ? null : CLIMB_PLAN_FIELD_MESSAGES.timeInvalid;
}

/** フォーム全体を検証する。キーは入力名なので、そのまま `validationErrors` へ渡せる。 */
export function validateClimbPlanForm(
  values: ClimbPlanFormValues,
  today: string,
  staysOvernight: boolean,
): FieldErrors {
  const fieldErrors: FieldErrors = {};

  const plannedDateError = validatePlannedDate(values.plannedDate, today);
  if (plannedDateError !== null) {
    fieldErrors[PLAN_FIELD.plannedDate] = plannedDateError;
  }

  const accommodationPlaceError = validateAccommodationPlace(
    staysOvernight,
    values.accommodationPlace,
  );
  if (accommodationPlaceError !== null) {
    fieldErrors[PLAN_FIELD.accommodationPlace] = accommodationPlaceError;
  }

  const summitTimeError = validatePlanTime(values.summitTime);
  if (summitTimeError !== null) {
    fieldErrors[PLAN_FIELD.summitTime] = summitTimeError;
  }

  const descentTimeError = validatePlanTime(values.descentTime);
  if (descentTimeError !== null) {
    fieldErrors[PLAN_FIELD.descentTime] = descentTimeError;
  }

  return fieldErrors;
}
