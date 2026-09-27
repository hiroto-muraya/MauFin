import { beforeEach, describe, expect, it, vi } from "vitest";
import { CLIMB_PLAN_LIST_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanWithMountain } from "@/lib/plans/types";
import { PLAN_FIXTURE } from "@/test/fixtures/plans";

const { createSupabaseServerClient, getAuthenticatedUser } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
  getAuthenticatedUser: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/auth/session", () => ({ getAuthenticatedUser }));

const { findOwnClimbPlans } = await import("@/lib/plans/list");

const USER_ID = PLAN_FIXTURE.user_id;

type QueryResult<T> = { data: T | null; error: { message: string } | null };

type Call = { table: string; method: string; args: unknown[] };

/**
 * テーブルごとの応答を返すクエリビルダーのスタブ。
 * どのテーブルにどの絞り込み・並び順を指定したかを記録する。
 */
function stubSupabase(results: {
  plans: QueryResult<ClimbPlanWithMountain[]>;
  documents?: QueryResult<{ climb_plan_id: number }[]>;
}) {
  const calls: Call[] = [];

  createSupabaseServerClient.mockResolvedValue({
    from: (table: string) => {
      const result =
        table === "climb_plans"
          ? results.plans
          : (results.documents ?? { data: [], error: null });
      const record =
        (method: string) =>
        (...args: unknown[]) => {
          calls.push({ table, method, args });
          return builder;
        };
      const builder = {
        select: record("select"),
        eq: record("eq"),
        in: record("in"),
        order: record("order"),
        returns: () => Promise.resolve(result),
      };
      return builder;
    },
  });

  return calls;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
  getAuthenticatedUser.mockResolvedValue({
    id: USER_ID,
    email: null,
    userName: null,
  });
});

describe("findOwnClimbPlans", () => {
  it("本人の計画だけを、登山日の新しい順に引く", async () => {
    const calls = stubSupabase({ plans: { data: [], error: null } });

    await findOwnClimbPlans();

    const planCalls = calls.filter((call) => call.table === "climb_plans");
    expect(planCalls).toContainEqual({
      table: "climb_plans",
      method: "eq",
      args: ["user_id", USER_ID],
    });
    expect(planCalls).toContainEqual({
      table: "climb_plans",
      method: "order",
      args: ["planned_date", { ascending: false }],
    });
  });

  it("計画書を作成済みかどうかを計画ごとに付ける", async () => {
    const other = { ...PLAN_FIXTURE, id: 8 };
    const calls = stubSupabase({
      plans: { data: [PLAN_FIXTURE, other], error: null },
      documents: { data: [{ climb_plan_id: other.id }], error: null },
    });

    const result = await findOwnClimbPlans();

    expect(result).toEqual({
      ok: true,
      plans: [
        { ...PLAN_FIXTURE, hasDocument: false },
        { ...other, hasDocument: true },
      ],
    });
    expect(calls).toContainEqual({
      table: "climb_plan_documents",
      method: "in",
      args: ["climb_plan_id", [PLAN_FIXTURE.id, other.id]],
    });
  });

  it("計画が無ければ計画書は問い合わせない", async () => {
    const calls = stubSupabase({ plans: { data: [], error: null } });

    const result = await findOwnClimbPlans();

    expect(result).toEqual({ ok: true, plans: [] });
    expect(calls.some((call) => call.table === "climb_plan_documents")).toBe(
      false,
    );
  });

  // proxy.ts の保護が外れても、他人の計画を読みに行かない。
  it("未ログインなら問い合わせずに空で返す", async () => {
    getAuthenticatedUser.mockResolvedValue(null);

    const result = await findOwnClimbPlans();

    expect(result).toEqual({ ok: true, plans: [] });
    expect(createSupabaseServerClient).not.toHaveBeenCalled();
  });

  it("取得に失敗したらDBのエラーを見せずに共通の文言を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      plans: { data: null, error: { message: "permission denied" } },
    });

    const result = await findOwnClimbPlans();

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_LIST_MESSAGES.unavailable,
    });
  });

  it("計画書の取得に失敗した場合も共通の文言を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      plans: { data: [PLAN_FIXTURE], error: null },
      documents: { data: null, error: { message: "permission denied" } },
    });

    const result = await findOwnClimbPlans();

    expect(result).toEqual({
      ok: false,
      message: CLIMB_PLAN_LIST_MESSAGES.unavailable,
    });
  });
});
