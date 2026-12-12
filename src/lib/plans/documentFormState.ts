import {
  ACCOMMODATION_OPTIONS,
  isPlanTime,
  TIME_UNSPECIFIED_VALUE,
} from "@/config/plans";
import type { ClimbPlanFormValues, FieldErrors } from "@/lib/plans/formState";
import type {
  ClimbPlanDocument,
  ClimbPlanDocumentSource,
} from "@/lib/plans/types";

/**
 * 計画書で追加するinput名（仕様書8-1）。
 * 計画の内容は `PLAN_FIELD` をそのまま使う。どちらも登山計画書APIの本文のキーと同じ。
 */
export const DOCUMENT_FIELD = {
  climberName: "climber_name",
  contactPhone: "contact_phone",
  emergencyContact: "emergency_contact",
} as const;

/** 入力中の値。計画の内容に、登山者の情報を加えたもの。 */
export type ClimbPlanDocumentFormValues = ClimbPlanFormValues & {
  climberName: string;
  contactPhone: string;
  emergencyContact: string;
};

export type ClimbPlanDocumentFormState = {
  formError: string | null;
  fieldErrors: FieldErrors;
  values: ClimbPlanDocumentFormValues;
  /**
   * 保存済みの計画書。PDFにはこの内容を載せる。
   * 画面を開いた時点で作成済みならその計画書、未作成ならnullから始まる。
   */
  savedDocument: ClimbPlanDocument | null;
  /** 保存に成功した直後だけtrue。完了の通知に使う。 */
  justSaved: boolean;
};

/**
 * DBの時刻をフォームの選択値へ変換する。
 *
 * time型の列は "09:00:00" のように秒まで返すため、選択肢の `HH:MM` に揃える。
 * 選択肢に無い時刻は、保存し直すとAPIに拒まれるため「指定なし」へ寄せる。
 */
export function toPlanTimeKey(time: string | null): string {
  if (time === null) {
    return TIME_UNSPECIFIED_VALUE;
  }

  const minutes = time.slice(0, "HH:MM".length);
  return isPlanTime(minutes) ? minutes : TIME_UNSPECIFIED_VALUE;
}

/** 宿泊の有無をラジオの値へ戻す。フォームでは真偽値ではなく文字列で持つ。 */
function toAccommodationKey(staysOvernight: boolean): string {
  const [noStay, stay] = ACCOMMODATION_OPTIONS;
  return staysOvernight ? stay.value : noStay.value;
}

/**
 * フォームの初期値。
 *
 * 計画書が作成済みならその内容を、未作成なら計画の内容を引き継ぐ（仕様書8-1）。
 * 登山者の情報は計画に無いため、未作成のときは空から始める。
 */
export function createInitialClimbPlanDocumentFormState({
  plan,
  document,
}: ClimbPlanDocumentSource): ClimbPlanDocumentFormState {
  const base = document ?? plan;

  return {
    formError: null,
    fieldErrors: {},
    values: {
      plannedDate: base.planned_date,
      routeText: base.route_text ?? "",
      accommodation: toAccommodationKey(base.accommodation_flag),
      accommodationPlace: base.accommodation_place ?? "",
      members: base.members ?? "",
      summitTime: toPlanTimeKey(base.summit_time),
      descentTime: toPlanTimeKey(base.descent_time),
      gearText: base.gear_text ?? "",
      climberName: document?.climber_name ?? "",
      contactPhone: document?.contact_phone ?? "",
      emergencyContact: document?.emergency_contact ?? "",
    },
    savedDocument: document,
    justSaved: false,
  };
}
