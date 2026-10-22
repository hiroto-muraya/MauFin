import { API_ROUTES, myPageCandidateApiPath } from "@/config/navigation";
import {
  type FailureMessages,
  readBody,
  toErrorMessage,
} from "@/lib/http/apiResponse";
import {
  MY_CANDIDATE_DELETE_MESSAGES,
  MY_CANDIDATE_MESSAGES,
  MY_PLAN_MESSAGES,
  MY_RECORD_MESSAGES,
} from "@/lib/mypage/messages";
import type {
  MyCandidateDeleteResult,
  MyCandidateItem,
  MyPageListBody,
  MyPageListResult,
  MyPlanItem,
  MyRecordItem,
} from "@/lib/mypage/types";

/**
 * マイページの一覧APIを呼ぶ。3つの一覧は応答の形が同じため、呼び出しと応答の解釈をまとめる。
 * 一覧を組み立てる処理そのものは `/api/mypage/*` が持つ。
 */
async function fetchList<T>(
  path: string,
  messages: FailureMessages,
): Promise<MyPageListResult<T>> {
  let response: Response;

  try {
    // ログイン中の利用者ごとに中身が変わるため、ブラウザのキャッシュを使わない。
    response = await fetch(path, { cache: "no-store" });
  } catch (error) {
    // 通信自体が失敗した場合。原因は利用者に見せず、ブラウザのログにだけ残す。
    console.error("マイページの一覧の取得に失敗しました", path, error);
    return { ok: false, message: messages.unavailable };
  }

  const payload = await readBody<MyPageListBody<T>>(response);

  if (!response.ok) {
    return {
      ok: false,
      message: toErrorMessage(response.status, payload, messages),
    };
  }

  // 成功の応答でも形が崩れていれば、空の一覧と取り違えないよう失敗として扱う。
  if (!Array.isArray(payload.items)) {
    return { ok: false, message: messages.unavailable };
  }

  return { ok: true, items: payload.items };
}

/** 登山候補の一覧（仕様書10-1）。新しく加えた順に並ぶ。 */
export function fetchMyCandidates(): Promise<
  MyPageListResult<MyCandidateItem>
> {
  return fetchList(API_ROUTES.myPageCandidates, MY_CANDIDATE_MESSAGES);
}

/** 登山計画の一覧（仕様書10-2）。登山日の近い順に並ぶ。 */
export function fetchMyPlans(): Promise<MyPageListResult<MyPlanItem>> {
  return fetchList(API_ROUTES.myPagePlans, MY_PLAN_MESSAGES);
}

/** 登山記録の一覧（仕様書10-3）。登山日の新しい順に並ぶ。 */
export function fetchMyRecords(): Promise<MyPageListResult<MyRecordItem>> {
  return fetchList(API_ROUTES.myPageRecords, MY_RECORD_MESSAGES);
}

/** 存在しない候補を指したときの応答。 */
const NOT_FOUND_STATUS = 404;

/**
 * 登山候補を外す。
 *
 * 404は「すでに無い」ことなので成功として扱う。別のタブで外した候補を
 * もう一度外そうとしたときに、消えているのにエラーを見せないため。
 */
export async function deleteMyCandidate(
  candidateId: number,
): Promise<MyCandidateDeleteResult> {
  let response: Response;

  try {
    response = await fetch(myPageCandidateApiPath(candidateId), {
      method: "DELETE",
    });
  } catch (error) {
    console.error("登山候補の削除に失敗しました", error);
    return { ok: false, message: MY_CANDIDATE_DELETE_MESSAGES.unavailable };
  }

  if (response.ok || response.status === NOT_FOUND_STATUS) {
    return { ok: true };
  }

  const payload = await readBody(response);

  return {
    ok: false,
    message: toErrorMessage(
      response.status,
      payload,
      MY_CANDIDATE_DELETE_MESSAGES,
    ),
  };
}
