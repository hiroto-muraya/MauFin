import { TIME_UNSPECIFIED_VALUE } from "@/config/plans";
import { toPlanTimeKey } from "@/lib/plans/documentFormState";

const TIME_UNSPECIFIED_TEXT = "指定なし";

/** DBの時刻（秒付きのこともある）を表示用の `HH:MM` へ整形する。 */
export function formatPlanTime(time: string | null): string {
  const key = toPlanTimeKey(time);
  return key === TIME_UNSPECIFIED_VALUE ? TIME_UNSPECIFIED_TEXT : key;
}
