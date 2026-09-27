import type { ClimbPlanDocumentFormValues } from "@/lib/plans/documentFormState";
import { DOCUMENT_FIELD } from "@/lib/plans/documentFormState";
import type { FieldErrors } from "@/lib/plans/formState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import { CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES } from "@/lib/plans/messages";
import {
  validateAccommodationPlace,
  validatePlannedDateFormat,
  validatePlanTime,
} from "@/lib/plans/validation";

/** 必須の文字項目が空白だけでないかを確かめる。 */
function validateRequiredText(value: string, message: string): string | null {
  return value.trim().length === 0 ? message : null;
}

/**
 * 計画書のフォーム全体を検証する。キーは入力名なので、そのまま `validationErrors` へ渡せる。
 *
 * 計画の内容は登山計画画面と同じ規則で確かめるが、過去日は拒まない。
 * 登録済みの計画から作るため、計画の日付がすでに過ぎていることがある。
 */
export function validateClimbPlanDocumentForm(
  values: ClimbPlanDocumentFormValues,
  staysOvernight: boolean,
): FieldErrors {
  const checks: [string, string | null][] = [
    [PLAN_FIELD.plannedDate, validatePlannedDateFormat(values.plannedDate)],
    [
      PLAN_FIELD.accommodationPlace,
      validateAccommodationPlace(staysOvernight, values.accommodationPlace),
    ],
    [PLAN_FIELD.summitTime, validatePlanTime(values.summitTime)],
    [PLAN_FIELD.descentTime, validatePlanTime(values.descentTime)],
    [
      DOCUMENT_FIELD.climberName,
      validateRequiredText(
        values.climberName,
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.climberNameRequired,
      ),
    ],
    [
      DOCUMENT_FIELD.contactPhone,
      validateRequiredText(
        values.contactPhone,
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.contactPhoneRequired,
      ),
    ],
    [
      DOCUMENT_FIELD.emergencyContact,
      validateRequiredText(
        values.emergencyContact,
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.emergencyContactRequired,
      ),
    ],
  ];

  const fieldErrors: FieldErrors = {};

  for (const [field, error] of checks) {
    if (error !== null) {
      fieldErrors[field] = error;
    }
  }

  return fieldErrors;
}
