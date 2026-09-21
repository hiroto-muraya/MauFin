import { climbPlansApiPath } from "@/config/navigation";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";
import type {
  ClimbPlan,
  ClimbPlanCreateResult,
  ClimbPlanRequest,
} from "@/lib/plans/types";

/** 応答の本文。JSONでない応答や本文の無い応答もありうるため、必ずnullを許す。 */
async function readBody(
  response: Response,
): Promise<{ error?: unknown } & Partial<ClimbPlan>> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

/**
 * 失敗の応答を画面に出す文言へ変換する。
 *
 * APIはサーバー側の失敗のときDBの生のエラーをそのまま返すため、
 * 5xxは内容を見ずに共通の文言へ置き換える。利用者が直せるのは入力だけなので、
 * 入力の誤り（4xx）に限りAPIの文言をそのまま見せる。
 */
function toErrorMessage(status: number, body: { error?: unknown }): string {
  if (status === 401) {
    return CLIMB_PLAN_MESSAGES.unauthenticated;
  }
  if (status >= 400 && status < 500 && typeof body.error === "string") {
    return body.error;
  }
  return CLIMB_PLAN_MESSAGES.unavailable;
}

/**
 * 登山計画を登録する。
 * 登録処理そのものは `/api/mountains/[mountainId]/plans` が持つため、ここは呼び出しと
 * 応答の解釈だけを行う。
 */
export async function createClimbPlan(
  mountainId: number,
  body: ClimbPlanRequest,
): Promise<ClimbPlanCreateResult> {
  let response: Response;

  try {
    response = await fetch(climbPlansApiPath(mountainId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    // 通信自体が失敗した場合。原因は利用者に見せず、ブラウザのログにだけ残す。
    console.error("登山計画の登録に失敗しました", error);
    return { ok: false, message: CLIMB_PLAN_MESSAGES.unavailable };
  }

  const payload = await readBody(response);

  if (!response.ok) {
    return { ok: false, message: toErrorMessage(response.status, payload) };
  }

  return { ok: true, plan: payload as ClimbPlan };
}
