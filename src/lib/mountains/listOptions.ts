import type { MountainOption } from "@/lib/mountains/options";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type MountainOptionsResult =
  | { ok: true; mountains: MountainOption[] }
  | { ok: false };

/**
 * 登山記録フォームの山の選択肢を取得する。
 * フォームを開いた時点で全件を渡し、県を切り替えるたびの通信をなくす。
 */
export async function listMountainOptions(): Promise<MountainOptionsResult> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("mountains")
    .select("id, name, region")
    .returns<MountainOption[]>();

  if (error !== null) {
    // 画面には一般的な文言しか出さないため、原因はサーバーログにだけ残す。
    console.error("mountains の一覧取得に失敗しました", error);
    return { ok: false };
  }

  return { ok: true, mountains: data ?? [] };
}
