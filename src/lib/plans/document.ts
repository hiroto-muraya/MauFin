import { getAuthenticatedUser } from "@/lib/auth/session";
import { parseSerialId } from "@/lib/id";
import type {
  ClimbPlanDocument,
  ClimbPlanDocumentSourceResult,
  ClimbPlanWithMountain,
} from "@/lib/plans/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * 登山計画書画面の元データを取得する。
 *
 * 計画書APIには取得（GET）が無いため、画面の初期表示はServer Componentから直接読む。
 * APIと同じく本人の計画に限る。他人の計画は「見つからない」として扱い、存在を明かさない。
 */
export async function findClimbPlanDocumentSource(
  planId: string,
): Promise<ClimbPlanDocumentSourceResult> {
  const id = parseSerialId(planId);

  if (id === null) {
    return { ok: false, reason: "invalidId" };
  }

  const user = await getAuthenticatedUser();

  // 未ログインは proxy.ts で退避させているが、保護が外れても他人の計画を読ませない。
  if (user === null) {
    return { ok: false, reason: "notFound" };
  }

  const supabase = await createSupabaseServerClient();

  const { data: plan, error: planError } = await supabase
    .from("climb_plans")
    .select("*, mountains(name)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<ClimbPlanWithMountain>();

  if (planError !== null) {
    // 画面には一般的な文言しか出さないため、原因はサーバーログにだけ残す。
    console.error("climb_plans の取得に失敗しました", planError);
    return { ok: false, reason: "unavailable" };
  }

  if (plan === null) {
    return { ok: false, reason: "notFound" };
  }

  const { data: document, error: documentError } = await supabase
    .from("climb_plan_documents")
    .select("*")
    .eq("climb_plan_id", id)
    .maybeSingle<ClimbPlanDocument>();

  if (documentError !== null) {
    console.error("climb_plan_documents の取得に失敗しました", documentError);
    return { ok: false, reason: "unavailable" };
  }

  return { ok: true, source: { plan, document } };
}
