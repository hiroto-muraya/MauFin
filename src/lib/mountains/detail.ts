import type { Mountain, MountainDetailResult } from "@/lib/mountains/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * URLの山IDを数値へ正規化する。
 *
 * `Number` は "0x10" や " 1 " や "1e3" も受け付けてしまい、URLと問い合わせる行が
 * 一致しなくなる。IDはbigintの連番なので、10進の整数表記だけを通す。
 */
export function parseMountainId(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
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
