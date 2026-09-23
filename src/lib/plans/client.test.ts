import { beforeEach, describe, expect, it, vi } from "vitest";
import { climbPlansApiPath } from "@/config/navigation";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanRequest } from "@/lib/plans/types";

const { createClimbPlan } = await import("@/lib/plans/client");

const REQUEST: ClimbPlanRequest = {
  planned_date: "2026-09-20",
  route_text: "1号路(表参道コース)",
  accommodation_flag: false,
  accommodation_place: null,
  members: null,
  summit_time: "09:00",
  descent_time: "15:00",
  gear_text: null,
};

const CREATED_PLAN = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_id: 1,
  ...REQUEST,
};

/** fetchの応答を差し替える。JSONでない応答も再現できるよう本文は文字列で渡す。 */
function stubFetch(status: number, body: string) {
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

describe("createClimbPlan", () => {
  it("登山計画登録APIへJSONでPOSTする", async () => {
    const fetchMock = stubFetch(201, JSON.stringify(CREATED_PLAN));

    await createClimbPlan(1, REQUEST);

    expect(fetchMock).toHaveBeenCalledWith(climbPlansApiPath(1), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(REQUEST),
    });
  });

  it("登録できたら計画を返す", async () => {
    stubFetch(201, JSON.stringify(CREATED_PLAN));

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({ ok: true, plan: CREATED_PLAN });
  });

  // 入力の誤りは利用者が直せるため、APIが返した文言をそのまま見せる。
  it("入力の誤りはAPIの文言をそのまま返す", async () => {
    stubFetch(400, JSON.stringify({ error: "登山日時は必須です" }));

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({ ok: false, message: "登山日時は必須です" });
  });

  it("山が見つからない場合もAPIの文言を返す", async () => {
    stubFetch(404, JSON.stringify({ error: "山が見つかりません" }));

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({ ok: false, message: "山が見つかりません" });
  });

  it("未ログインは再ログインを促す文言に置き換える", async () => {
    stubFetch(401, JSON.stringify({ error: "未ログインです" }));

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unauthenticated,
    });
  });

  // APIはサーバー側の失敗でDBの生のエラーをそのまま返す。画面には出さない。
  it("サーバー側の失敗はDBのエラーを見せずに共通の文言を返す", async () => {
    stubFetch(
      500,
      JSON.stringify({ error: "permission denied for table climb_plans" }),
    );

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unavailable,
    });
    expect(JSON.stringify(result)).not.toContain("permission denied");
  });

  it("JSONでない応答でも落ちない", async () => {
    stubFetch(502, "<html>Bad Gateway</html>");

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unavailable,
    });
  });

  it("通信できない場合も共通の文言を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Failed to fetch")),
    );

    const result = await createClimbPlan(1, REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unavailable,
    });
  });
});
