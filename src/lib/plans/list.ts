import { getAuthenticatedUser } from "@/lib/auth/session";
import { CLIMB_PLAN_LIST_MESSAGES } from "@/lib/plans/messages";
import type {
  ClimbPlanListResult,
  ClimbPlanWithMountain,
} from "@/lib/plans/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * ログイン中の利用者が登録した登山計画を、登山日の新しい順に取得する。
 *
 * 一覧を返すAPIは無いため、登山計画画面（Server Component）から直接読む。
 * 計画書の有無は別の問い合わせで確かめる。1対1の埋め込みはDBの制約次第で
 * 配列にもオブジェクトにもなり、応答の形が安定しないため。
 */
export async function findOwnClimbPlans(): Promise<ClimbPlanListResult> {
  const user = await getAuthenticatedUser();

  // 未ログインは proxy.ts で退避させているが、保護が外れても他人の計画を読ませない。
  if (user === null) {
    return { ok: true, plans: [] };
  }

  const supabase = await createSupabaseServerClient();

  const { data: plans, error: plansError } = await supabase
    .from("climb_plans")
    .select("*, mountains(name)")
    .eq("user_id", user.id)
    .order("planned_date", { ascending: false })
    .order("id", { ascending: false })
    .returns<ClimbPlanWithMountain[]>();

  if (plansError !== null) {
    console.error("climb_plans の取得に失敗しました", plansError);
    return { ok: false, message: CLIMB_PLAN_LIST_MESSAGES.unavailable };
  }

  if (plans.length === 0) {
    return { ok: true, plans: [] };
  }

  const { data: documents, error: documentsError } = await supabase
    .from("climb_plan_documents")
    .select("climb_plan_id")
    .in(
      "climb_plan_id",
      plans.map((plan) => plan.id),
    )
    .returns<{ climb_plan_id: number }[]>();

  if (documentsError !== null) {
    console.error("climb_plan_documents の取得に失敗しました", documentsError);
    return { ok: false, message: CLIMB_PLAN_LIST_MESSAGES.unavailable };
  }

  const documentPlanIds = new Set(
    documents.map((document) => document.climb_plan_id),
  );

  return {
    ok: true,
    plans: plans.map((plan) => ({
      ...plan,
      hasDocument: documentPlanIds.has(plan.id),
    })),
  };
}
