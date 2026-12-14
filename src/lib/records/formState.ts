import type { ClimbRecord } from "@/lib/records/types";

/**
 * フォームのinput名。
 *
 * 登山記録APIが受け取るFormDataのキーと同じにしてある。react-aria-components の
 * `Form validationErrors` はinput名をキーにエラーを配るため、項目ごとのエラーを
 * そのまま該当の入力へ結び付けられる。
 */
export const RECORD_FIELD = {
  /** 県の選択。山を絞り込むためだけの入力で、APIには送らない。 */
  prefecture: "prefecture",
  mountainId: "mountain_id",
  climbedDate: "climbed_date",
  weather: "weather",
  comment: "comment",
  /** 写真はフォームの入力ではなくReactの状態で持ち、送信時にFormDataへ足す。 */
  photos: "photos",
} as const;

/** input名 -> エラーメッセージ。 */
export type FieldErrors = Record<string, string>;

/**
 * 入力中の値。送信に失敗したとき、フォームのリセットで入力を失わないために持つ。
 * 写真は文字列にできないため含めず、フォーム側の状態で持ち続ける。
 */
export type ClimbRecordFormValues = {
  /** mountainsのid。選択前は空文字。 */
  mountainId: string;
  climbedDate: string;
  weather: string;
  comment: string;
};

export type ClimbRecordFormState = {
  /** フォーム全体に対するエラー（通信の失敗や認証切れなど）。 */
  formError: string | null;
  fieldErrors: FieldErrors;
  values: ClimbRecordFormValues;
  /** 登録できた記録。仕様書9-2の通り画面は遷移しないため、完了の通知にだけ使う。 */
  createdRecord: ClimbRecord | null;
};

/**
 * 入力欄の初期値。
 * 登山日は当日を既定にする。時間帯で日付が変わるため呼び出し側から渡す。
 * 天候は必須項目だが、選び忘れに気付けるよう既定では選ばせない。
 */
export function createInitialClimbRecordFormValues(
  today: string,
): ClimbRecordFormValues {
  return {
    mountainId: "",
    climbedDate: today,
    weather: "",
    comment: "",
  };
}

export function createInitialClimbRecordFormState(
  today: string,
): ClimbRecordFormState {
  return {
    formError: null,
    fieldErrors: {},
    values: createInitialClimbRecordFormValues(today),
    createdRecord: null,
  };
}
