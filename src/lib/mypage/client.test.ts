import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_ROUTES, myPageCandidateApiPath } from "@/config/navigation";
import {
  MY_CANDIDATE_DELETE_MESSAGES,
  MY_CANDIDATE_MESSAGES,
  MY_PLAN_MESSAGES,
  MY_RECORD_MESSAGES,
} from "@/lib/mypage/messages";
import type {
  MyCandidateItem,
  MyPlanItem,
  MyRecordItem,
} from "@/lib/mypage/types";

const { deleteMyCandidate, fetchMyCandidates, fetchMyPlans, fetchMyRecords } =
  await import("@/lib/mypage/client");

const CANDIDATE: MyCandidateItem = {
  candidate_id: 3,
  mountain_id: 1,
  mountain_name: "高尾山",
  difficulty: "初級",
  created_at: "2026-10-15T14:00:00+00:00",
};

const PLAN: MyPlanItem = {
  plan_id: 7,
  mountain_name: "高尾山",
  planned_date: "2026-11-01",
  has_document: true,
};

const RECORD: MyRecordItem = {
  record_id: 5,
  mountain_name: null,
  climbed_date: "2026-10-12",
  weather: "曇り",
  thumbnail_photo_url: null,
};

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

describe.each([
  {
    name: "fetchMyCandidates",
    load: fetchMyCandidates,
    path: API_ROUTES.myPageCandidates,
    item: CANDIDATE,
    messages: MY_CANDIDATE_MESSAGES,
  },
  {
    name: "fetchMyPlans",
    load: fetchMyPlans,
    path: API_ROUTES.myPagePlans,
    item: PLAN,
    messages: MY_PLAN_MESSAGES,
  },
  {
    name: "fetchMyRecords",
    load: fetchMyRecords,
    path: API_ROUTES.myPageRecords,
    item: RECORD,
    messages: MY_RECORD_MESSAGES,
  },
])("$name", ({ load, path, item, messages }) => {
  // 利用者ごとに中身が変わるため、ブラウザのキャッシュから古い一覧を返させない。
  it("一覧APIをキャッシュを使わずに呼ぶ", async () => {
    const fetchMock = stubFetch(200, JSON.stringify({ items: [item] }));

    await load();

    expect(fetchMock).toHaveBeenCalledWith(path, { cache: "no-store" });
  });

  it("取得できたら一覧を返す", async () => {
    stubFetch(200, JSON.stringify({ items: [item] }));

    await expect(load()).resolves.toEqual({ ok: true, items: [item] });
  });

  it("未ログインは再ログインを促す文言に置き換える", async () => {
    stubFetch(401, JSON.stringify({ error: "未ログインです" }));

    await expect(load()).resolves.toEqual({
      ok: false,
      message: messages.unauthenticated,
    });
  });

  it("サーバー側の失敗はDBのエラーを見せずに共通の文言を返す", async () => {
    stubFetch(500, JSON.stringify({ error: "relation does not exist" }));

    const result = await load();

    expect(result).toEqual({ ok: false, message: messages.unavailable });
    expect(JSON.stringify(result)).not.toContain("relation");
  });

  // 形の崩れた応答を空の一覧と取り違えると、登録したものが消えたように見える。
  it("成功の応答でも一覧が無ければ失敗として扱う", async () => {
    stubFetch(200, JSON.stringify({}));

    await expect(load()).resolves.toEqual({
      ok: false,
      message: messages.unavailable,
    });
  });

  it("通信自体が失敗したら共通の文言を返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(load()).resolves.toEqual({
      ok: false,
      message: messages.unavailable,
    });
  });
});

describe("deleteMyCandidate", () => {
  it("候補のIDを指してDELETEする", async () => {
    const fetchMock = stubFetch(204, null);

    await deleteMyCandidate(3);

    expect(fetchMock).toHaveBeenCalledWith(myPageCandidateApiPath(3), {
      method: "DELETE",
    });
  });

  it("本文の無い204を成功として扱う", async () => {
    stubFetch(204, null);

    await expect(deleteMyCandidate(3)).resolves.toEqual({ ok: true });
  });

  // 別のタブなどで外し済みなら、目的はもう果たされている。
  it("見つからない候補は外し済みとして成功にする", async () => {
    stubFetch(404, JSON.stringify({ error: "登山候補が見つかりません" }));

    await expect(deleteMyCandidate(3)).resolves.toEqual({ ok: true });
  });

  it("未ログインは再ログインを促す文言に置き換える", async () => {
    stubFetch(401, JSON.stringify({ error: "未ログインです" }));

    await expect(deleteMyCandidate(3)).resolves.toEqual({
      ok: false,
      message: MY_CANDIDATE_DELETE_MESSAGES.unauthenticated,
    });
  });

  it("サーバー側の失敗は共通の文言を返す", async () => {
    stubFetch(500, JSON.stringify({ error: "permission denied" }));

    await expect(deleteMyCandidate(3)).resolves.toEqual({
      ok: false,
      message: MY_CANDIDATE_DELETE_MESSAGES.unavailable,
    });
  });
});
