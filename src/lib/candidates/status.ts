import { getAuthenticatedUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * ログイン中の利用者が、この山をすでに登山候補に加えているか。
 *
 * 詳細画面のボタンを最初から「追加済み」で出すためだけに使う。
 * 確かめられなかったときは未追加として扱う。追加を押しても、APIが409を返し
 * 追加済みとして表示を直すため、利用者が困ることはない。
 */
export async function isMountainCandidate(
  mountainId: number,
): Promise<boolean> {
  const user = await getAuthenticatedUser();

  if (user === null) {
    return false;
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("mountain_candidates")
    .select("id")
    .eq("user_id", user.id)
    .eq("mountain_id", mountainId)
    .limit(1)
    .maybeSingle();

  if (error !== null) {
    console.error("mountain_candidates の取得に失敗しました", error);
    return false;
  }

  return data !== null;
}
