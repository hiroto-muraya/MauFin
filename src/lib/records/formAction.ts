import { isWeather } from "@/config/records";
import { readField, toNullable } from "@/lib/formData";
import { parseSerialId } from "@/lib/id";
import { todayPlanDate } from "@/lib/plans/date";
import { createClimbRecord } from "@/lib/records/client";
import {
  type ClimbRecordFormState,
  type ClimbRecordFormValues,
  createInitialClimbRecordFormValues,
  RECORD_FIELD,
} from "@/lib/records/formState";
import type { ClimbRecordRequest } from "@/lib/records/types";
import { validateClimbRecordForm } from "@/lib/records/validation";

export function readClimbRecordFormValues(
  formData: FormData,
): ClimbRecordFormValues {
  return {
    mountainId: readField(formData, RECORD_FIELD.mountainId),
    climbedDate: readField(formData, RECORD_FIELD.climbedDate),
    weather: readField(formData, RECORD_FIELD.weather),
    comment: readField(formData, RECORD_FIELD.comment),
  };
}

/**
 * 入力値をAPIへ送る内容へ変換する。
 * 検証を通った値だけを渡す前提だが、天候の型を絞るためにここでも確かめる。
 */
export function toClimbRecordRequest(
  values: ClimbRecordFormValues,
  photos: readonly File[],
): ClimbRecordRequest | null {
  const mountainId = parseSerialId(values.mountainId);
  if (mountainId === null || !isWeather(values.weather)) {
    return null;
  }

  return {
    mountain_id: mountainId,
    climbed_date: values.climbedDate,
    weather: values.weather,
    comment: toNullable(values.comment),
    photos: [...photos],
  };
}

/**
 * 登山記録フォームの送信。`useActionState` から呼ぶ。
 *
 * 写真はフォームの入力ではなく画面側の状態で持つため、引数で受け取る。
 * ファイルの入力欄に任せると、送信後のフォームのリセットで選んだ写真が消え、
 * 登録に失敗したときに選び直させることになる。
 *
 * 入力の検証はAPIも行うが、往復する前に同じ規則で確かめて項目ごとに返す。
 * APIの応答はフォーム全体のエラーになるため、どの項目が悪いかを示せない。
 */
export async function submitClimbRecord(
  photos: readonly File[],
  _prevState: ClimbRecordFormState,
  formData: FormData,
): Promise<ClimbRecordFormState> {
  const values = readClimbRecordFormValues(formData);
  // 送信の直前に当日を取り直す。日付をまたいで開いたままの画面でも判定がずれない。
  const today = todayPlanDate();
  const fieldErrors = validateClimbRecordForm(values, photos, today);
  const request = toClimbRecordRequest(values, photos);

  if (Object.keys(fieldErrors).length > 0 || request === null) {
    return { formError: null, fieldErrors, values, createdRecord: null };
  }

  const result = await createClimbRecord(request);

  if (!result.ok) {
    return {
      formError: result.message,
      fieldErrors: {},
      values,
      createdRecord: null,
    };
  }

  // 登録できたら入力を空に戻す。同じ記録を二重に登録しないよう、別の記録を書ける状態にする。
  return {
    formError: null,
    fieldErrors: {},
    values: createInitialClimbRecordFormValues(today),
    createdRecord: result.record,
  };
}
