import { mountainCandidatesApiPath } from "@/config/navigation";
import { MOUNTAIN_CANDIDATE_ADD_MESSAGES } from "@/lib/candidates/messages";
import type { MountainCandidateAddResult } from "@/lib/candidates/types";
import { readBody, toErrorMessage } from "@/lib/http/apiResponse";

/** 同じ山がすでに候補にあるときの応答。 */
const CONFLICT_STATUS = 409;

/**
 * 山を登山候補に加える。
 *
 * 409は「すでに候補にある」ことなので成功として扱う。別のタブで追加済みの山を
 * もう一度追加しようとしたときに、目的は果たされているのにエラーを見せないため。
 */
export async function addMountainCandidate(
  mountainId: number,
): Promise<MountainCandidateAddResult> {
  let response: Response;

  try {
    response = await fetch(mountainCandidatesApiPath(mountainId), {
      method: "POST",
    });
  } catch (error) {
    // 通信自体が失敗した場合。原因は利用者に見せず、ブラウザのログにだけ残す。
    console.error("登山候補の追加に失敗しました", error);
    return { ok: false, message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.unavailable };
  }

  if (response.ok || response.status === CONFLICT_STATUS) {
    return { ok: true };
  }

  const payload = await readBody(response);

  return {
    ok: false,
    message: toErrorMessage(
      response.status,
      payload,
      MOUNTAIN_CANDIDATE_ADD_MESSAGES,
    ),
  };
}
