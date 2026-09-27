/**
 * 登山計画で使う選択肢と既定値。
 * 入力フォーム（クライアント）と入力値の検証の両方から参照するため、
 * `server-only` は付けない。
 */

/** 「指定なし」を表す選択値。時刻は任意項目なので、選ばない状態も選べるようにする。 */
export const TIME_UNSPECIFIED_VALUE = "any";

/**
 * 時刻の刻み（分）。
 * 登山計画登録APIが30分刻み以外を受け付けないため、選択肢もこの刻みで作る。
 */
export const TIME_STEP_MINUTES = 30;

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/** `HH:MM` へ揃える。1桁の時刻が混ざるとAPIの検証を通らない。 */
function toTimeText(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** 00:00 から 23:30 までを刻み幅ごとに並べる。 */
export function buildStepTimes(stepMinutes: number): string[] {
  const times: string[] = [];

  for (
    let minutes = 0;
    minutes < HOURS_PER_DAY * MINUTES_PER_HOUR;
    minutes += stepMinutes
  ) {
    times.push(
      toTimeText(
        Math.floor(minutes / MINUTES_PER_HOUR),
        minutes % MINUTES_PER_HOUR,
      ),
    );
  }

  return times;
}

/** 時刻の選択肢。 */
export const PLAN_TIMES = buildStepTimes(TIME_STEP_MINUTES);

export function isPlanTime(value: string): boolean {
  return PLAN_TIMES.includes(value);
}

/**
 * 登頂・下山の予定時刻の初期値。
 * 仕様書7-1で「9:00(一旦適当)」とされている暫定値のため、確定後はここを変更する。
 */
export const DEFAULT_SUMMIT_TIME = "09:00";
export const DEFAULT_DESCENT_TIME = "09:00";

/** 宿泊の有無。フォームの値は文字列で持ち、送信時に真偽値へ変換する。 */
export const ACCOMMODATION_STAY_VALUE = "true";

export const ACCOMMODATION_OPTIONS = [
  { value: "false", label: "宿泊しない" },
  { value: ACCOMMODATION_STAY_VALUE, label: "宿泊する" },
] as const;

/** 仕様書7-1の初期値は「宿泊しない」。 */
export const DEFAULT_ACCOMMODATION_VALUE = "false";

/**
 * 登山日時を解釈する時間帯。
 *
 * サーバーの時間帯（UTCのことがある）で当日を決めると、日本の利用者にとっての
 * 「今日」とずれる。初期値の描画とサーバー・クライアント双方の検証でこの値を使い、
 * どこで判定しても同じ日付になるようにする。
 */
export const PLAN_TIME_ZONE = "Asia/Tokyo";

/**
 * 登山ルートが未入力のときに記録する文言。
 * 登山計画登録APIは未入力を自動でこの文言にするが、登山計画書APIはしないため、
 * 計画書を送るときは画面側で補う。
 */
export const ROUTE_UNDECIDED_TEXT = "未定";
