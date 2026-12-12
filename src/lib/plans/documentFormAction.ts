import { ACCOMMODATION_STAY_VALUE, ROUTE_UNDECIDED_TEXT } from "@/config/plans";
import { readField } from "@/lib/formData";
import { saveClimbPlanDocument } from "@/lib/plans/client";
import type {
  ClimbPlanDocumentFormState,
  ClimbPlanDocumentFormValues,
} from "@/lib/plans/documentFormState";
import { DOCUMENT_FIELD } from "@/lib/plans/documentFormState";
import { validateClimbPlanDocumentForm } from "@/lib/plans/documentValidation";
import {
  readClimbPlanFormValues,
  toClimbPlanRequest,
} from "@/lib/plans/formAction";
import type { ClimbPlanDocumentRequest } from "@/lib/plans/types";

export function readClimbPlanDocumentFormValues(
  formData: FormData,
): ClimbPlanDocumentFormValues {
  return {
    ...readClimbPlanFormValues(formData),
    climberName: readField(formData, DOCUMENT_FIELD.climberName),
    contactPhone: readField(formData, DOCUMENT_FIELD.contactPhone),
    emergencyContact: readField(formData, DOCUMENT_FIELD.emergencyContact),
  };
}

/**
 * 入力値をAPIの本文へ変換する。
 *
 * 計画の内容は登山計画と同じ変換を通す。ただし登山ルートは、登山計画書APIが
 * 空文字をそのまま保存してしまうため、登山計画と同じく「未定」を補う。
 */
export function toClimbPlanDocumentRequest(
  values: ClimbPlanDocumentFormValues,
): ClimbPlanDocumentRequest {
  const plan = toClimbPlanRequest(values);

  return {
    ...plan,
    route_text:
      plan.route_text.length === 0 ? ROUTE_UNDECIDED_TEXT : plan.route_text,
    climber_name: values.climberName.trim(),
    contact_phone: values.contactPhone.trim(),
    emergency_contact: values.emergencyContact.trim(),
  };
}

/**
 * 登山計画書フォームの送信。`useActionState` から呼ぶ。
 *
 * 保存済みの計画書があれば更新、無ければ作成する。どちらかは前回の状態で決めるため、
 * 一度作成したあとに続けて保存しても、APIに作成済みとして拒まれない。
 */
export async function submitClimbPlanDocument(
  planId: number,
  prevState: ClimbPlanDocumentFormState,
  formData: FormData,
): Promise<ClimbPlanDocumentFormState> {
  const values = readClimbPlanDocumentFormValues(formData);
  const staysOvernight = values.accommodation === ACCOMMODATION_STAY_VALUE;
  const fieldErrors = validateClimbPlanDocumentForm(values, staysOvernight);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ...prevState,
      formError: null,
      fieldErrors,
      values,
      justSaved: false,
    };
  }

  const result = await saveClimbPlanDocument(
    planId,
    prevState.savedDocument === null ? "create" : "update",
    toClimbPlanDocumentRequest(values),
  );

  if (!result.ok) {
    return {
      ...prevState,
      formError: result.message,
      fieldErrors: {},
      values,
      justSaved: false,
    };
  }

  return {
    formError: null,
    fieldErrors: {},
    values,
    savedDocument: result.document,
    justSaved: true,
  };
}
