import { parseSerialId } from "@/lib/id";
import type { Mountain, MountainDetailResult } from "@/lib/mountains/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** URLの山IDを数値へ正規化する。 */
export function parseMountainId(value: string): number | null {
  return parseSerialId(value);
}

/**
 * 山を1件取得する。
 * 詳細画面（Server Component）と `/api/mountains/[mountainId]` の双方から呼ばれる唯一の入口。
 */
export async function findMountain(
  mountainId: string,
): Promise<MountainDetailResult> {
  const id = parseMountainId(mountainId);

  if (id === null) {
    return { ok: false, reason: "invalidId" };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("mountains")
    .select("*")
    .eq("id", id)
    .maybeSingle<Mountain>();

  if (error !== null) {
    // 画面には一般的な文言しか出さないため、原因はサーバーログにだけ残す。
    console.error("mountains の取得に失敗しました", error);
    return { ok: false, reason: "unavailable" };
  }

  if (data === null) {
    return { ok: false, reason: "notFound" };
  }

  return { ok: true, mountain: data };
}
