import {
  climbPlanDocumentApiPath,
  climbPlansApiPath,
} from "@/config/navigation";
import { readBody, toErrorMessage } from "@/lib/http/apiResponse";
import {
  CLIMB_PLAN_DOCUMENT_MESSAGES,
  CLIMB_PLAN_MESSAGES,
} from "@/lib/plans/messages";
import type {
  ClimbPlan,
  ClimbPlanCreateResult,
  ClimbPlanDocument,
  ClimbPlanDocumentRequest,
  ClimbPlanDocumentSaveMode,
  ClimbPlanDocumentSaveResult,
  ClimbPlanRequest,
} from "@/lib/plans/types";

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

  const payload = await readBody<ClimbPlan>(response);

  if (!response.ok) {
    return {
      ok: false,
      message: toErrorMessage(response.status, payload, CLIMB_PLAN_MESSAGES),
    };
  }

  return { ok: true, plan: payload as ClimbPlan };
}

/** 保存方法ごとのHTTPメソッド。APIは作成済みの計画書へのPOSTを409で拒む。 */
const DOCUMENT_SAVE_METHODS = {
  create: "POST",
  update: "PUT",
} as const satisfies Record<ClimbPlanDocumentSaveMode, string>;

/**
 * 登山計画書を保存する。
 * 保存処理そのものは `/api/plans/[planId]/document` が持つため、ここは呼び出しと
 * 応答の解釈だけを行う。
 */
export async function saveClimbPlanDocument(
  planId: number,
  mode: ClimbPlanDocumentSaveMode,
  body: ClimbPlanDocumentRequest,
): Promise<ClimbPlanDocumentSaveResult> {
  let response: Response;

  try {
    response = await fetch(climbPlanDocumentApiPath(planId), {
      method: DOCUMENT_SAVE_METHODS[mode],
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("登山計画書の保存に失敗しました", error);
    return { ok: false, message: CLIMB_PLAN_DOCUMENT_MESSAGES.unavailable };
  }

  const payload = await readBody<ClimbPlanDocument>(response);

  if (!response.ok) {
    return {
      ok: false,
      message: toErrorMessage(
        response.status,
        payload,
        CLIMB_PLAN_DOCUMENT_MESSAGES,
      ),
    };
  }

  return { ok: true, document: payload as ClimbPlanDocument };
}
