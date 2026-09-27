import {
  ACCOMMODATION_STAY_VALUE,
  TIME_UNSPECIFIED_VALUE,
} from "@/config/plans";
import { createClimbPlan } from "@/lib/plans/client";
import { todayPlanDate } from "@/lib/plans/date";
import type {
  ClimbPlanFormState,
  ClimbPlanFormValues,
} from "@/lib/plans/formState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import type { ClimbPlanRequest } from "@/lib/plans/types";
import { validateClimbPlanForm } from "@/lib/plans/validation";

export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** 空文字をnullへ寄せる。APIは未入力をnullで受け取る。 */
export function toNullable(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/** 「指定なし」と未選択をnullへ寄せる。 */
function toNullableTime(value: string): string | null {
  return value === TIME_UNSPECIFIED_VALUE ? null : toNullable(value);
}

export function readClimbPlanFormValues(
  formData: FormData,
): ClimbPlanFormValues {
  return {
    plannedDate: readField(formData, PLAN_FIELD.plannedDate),
    routeText: readField(formData, PLAN_FIELD.routeText),
    accommodation: readField(formData, PLAN_FIELD.accommodationFlag),
    accommodationPlace: readField(formData, PLAN_FIELD.accommodationPlace),
    members: readField(formData, PLAN_FIELD.members),
    summitTime: readField(formData, PLAN_FIELD.summitTime),
    descentTime: readField(formData, PLAN_FIELD.descentTime),
    gearText: readField(formData, PLAN_FIELD.gearText),
  };
}

/**
 * 入力値をAPIの本文へ変換する。
 * 宿泊しない場合は宿泊場所を送らない。入力後に「宿泊しない」へ戻した文字が残っていても、
 * 計画には宿泊しないことだけが記録されるようにする。
 */
export function toClimbPlanRequest(
  values: ClimbPlanFormValues,
): ClimbPlanRequest {
  const staysOvernight = values.accommodation === ACCOMMODATION_STAY_VALUE;

  return {
    planned_date: values.plannedDate,
    // 未入力のときAPIが「未定」を入れるため、ここでは既定値を作らない。
    route_text: values.routeText.trim(),
    accommodation_flag: staysOvernight,
    accommodation_place: staysOvernight
      ? toNullable(values.accommodationPlace)
      : null,
    members: toNullable(values.members),
    summit_time: toNullableTime(values.summitTime),
    descent_time: toNullableTime(values.descentTime),
    gear_text: toNullable(values.gearText),
  };
}

/**
 * 登山計画フォームの送信。`useActionState` から呼ぶ。
 *
 * 入力の検証はAPIも行うが、往復する前に同じ規則で確かめて項目ごとに返す。
 * APIの応答はフォーム全体のエラーになるため、どの項目が悪いかを示せない。
 */
export async function submitClimbPlan(
  mountainId: number,
  _prevState: ClimbPlanFormState,
  formData: FormData,
): Promise<ClimbPlanFormState> {
  const values = readClimbPlanFormValues(formData);
  const staysOvernight = values.accommodation === ACCOMMODATION_STAY_VALUE;

  // 送信の直前に当日を取り直す。日付をまたいで開いたままの画面でも判定がずれない。
  const fieldErrors = validateClimbPlanForm(
    values,
    todayPlanDate(),
    staysOvernight,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { formError: null, fieldErrors, values, createdPlan: null };
  }

  const result = await createClimbPlan(mountainId, toClimbPlanRequest(values));

  if (!result.ok) {
    return {
      formError: result.message,
      fieldErrors: {},
      values,
      createdPlan: null,
    };
  }

  return { formError: null, fieldErrors: {}, values, createdPlan: result.plan };
}
