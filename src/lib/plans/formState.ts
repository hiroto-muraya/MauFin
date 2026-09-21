import {
  DEFAULT_ACCOMMODATION_VALUE,
  DEFAULT_DESCENT_TIME,
  DEFAULT_SUMMIT_TIME,
} from "@/config/plans";
import type { ClimbPlan } from "@/lib/plans/types";

/**
 * フォームのinput名。
 *
 * 登山計画登録APIが受け取る本文のキーと同じにしてある。react-aria-components の
 * `Form validationErrors` はinput名をキーにエラーを配るため、APIが項目ごとに返した
 * エラーもそのまま該当の入力へ結び付けられる。
 */
export const PLAN_FIELD = {
  plannedDate: "planned_date",
  routeText: "route_text",
  accommodationFlag: "accommodation_flag",
  accommodationPlace: "accommodation_place",
  members: "members",
  summitTime: "summit_time",
  descentTime: "descent_time",
  gearText: "gear_text",
} as const;

/**
 * input名 -> エラーメッセージ。
 * 認証フォームと同じ形だが、片方の都合でもう片方が変わらないよう別々に持つ。
 */
export type FieldErrors = Record<string, string>;

/** 入力中の値。Selectのキーやラジオの値に渡すため、真偽値ではなく文字列で持つ。 */
export type ClimbPlanFormValues = {
  plannedDate: string;
  routeText: string;
  accommodation: string;
  accommodationPlace: string;
  members: string;
  summitTime: string;
  descentTime: string;
  gearText: string;
};

export type ClimbPlanFormState = {
  /** フォーム全体に対するエラー（通信の失敗や認証切れなど）。 */
  formError: string | null;
  fieldErrors: FieldErrors;
  values: ClimbPlanFormValues;
  /** 登録できた計画。仕様書7-2の通り画面は遷移しないため、完了の通知にだけ使う。 */
  createdPlan: ClimbPlan | null;
};

/**
 * フォームの初期値。
 * 登山日時の初期値は仕様書7-1の「操作日」だが、時間帯で日付が変わるため呼び出し側から渡す。
 */
export function createInitialClimbPlanFormState(
  today: string,
): ClimbPlanFormState {
  return {
    formError: null,
    fieldErrors: {},
    values: {
      plannedDate: today,
      routeText: "",
      accommodation: DEFAULT_ACCOMMODATION_VALUE,
      accommodationPlace: "",
      members: "",
      summitTime: DEFAULT_SUMMIT_TIME,
      descentTime: DEFAULT_DESCENT_TIME,
      gearText: "",
    },
    createdPlan: null,
  };
}
