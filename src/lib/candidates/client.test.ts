import { beforeEach, describe, expect, it, vi } from "vitest";
import { mountainCandidatesApiPath } from "@/config/navigation";
import { addMountainCandidate } from "@/lib/candidates/client";
import { MOUNTAIN_CANDIDATE_ADD_MESSAGES } from "@/lib/candidates/messages";

/** fetchの応答を差し替える。JSONでない応答も再現できるよう本文は文字列で渡す。 */
function stubFetch(status: number, body: string | null) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body, {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("addMountainCandidate", () => {
  it("山のIDを指して本文なしでPOSTする", async () => {
    const fetchMock = stubFetch(201, JSON.stringify({ id: 3 }));

    await addMountainCandidate(8);

    expect(fetchMock).toHaveBeenCalledWith(mountainCandidatesApiPath(8), {
      method: "POST",
    });
  });

  it("作成できたら成功を返す", async () => {
    stubFetch(201, JSON.stringify({ id: 3, mountain_id: 8 }));

    await expect(addMountainCandidate(8)).resolves.toEqual({ ok: true });
  });

  // 別のタブなどで追加済みなら、目的はもう果たされている。
  it("すでに候補にある山は追加済みとして成功にする", async () => {
    stubFetch(
      409,
      JSON.stringify({ error: "この山はすでに登山候補に追加されています" }),
    );

    await expect(addMountainCandidate(8)).resolves.toEqual({ ok: true });
  });

  it("見つからない山はAPIの文言をそのまま返す", async () => {
    stubFetch(404, JSON.stringify({ error: "山が見つかりません" }));

    await expect(addMountainCandidate(8)).resolves.toEqual({
      ok: false,
      message: "山が見つかりません",
    });
  });

  it("未ログインは再ログインを促す文言に置き換える", async () => {
    stubFetch(401, JSON.stringify({ error: "未ログインです" }));

    await expect(addMountainCandidate(8)).resolves.toEqual({
      ok: false,
      message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.unauthenticated,
    });
  });

  it("サーバー側の失敗はDBのエラーを見せずに共通の文言を返す", async () => {
    stubFetch(500, JSON.stringify({ error: "permission denied" }));

    await expect(addMountainCandidate(8)).resolves.toEqual({
      ok: false,
      message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.unavailable,
    });
  });

  it("通信自体が失敗したら共通の文言を返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(addMountainCandidate(8)).resolves.toEqual({
      ok: false,
      message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.unavailable,
    });
  });
});
