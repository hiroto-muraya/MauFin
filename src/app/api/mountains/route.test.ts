import { beforeEach, describe, expect, it, vi } from "vitest";
import { MOUNTAIN_SEARCH_ERROR_MESSAGE } from "@/lib/mountains/messages";
import type { Mountain } from "@/lib/mountains/types";
import { createMountain, SORTABLE_MOUNTAINS } from "@/test/fixtures/mountains";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { GET } = await import("@/app/api/mountains/route");

type FilterCall = { method: string; column: string; value: unknown };

function stubSupabase(result: {
  data: Mountain[] | null;
  error: { message: string } | null;
}) {
  const filters: FilterCall[] = [];

  const builder = {
    select: () => builder,
    eq: (column: string, value: unknown) => {
      filters.push({ method: "eq", column, value });
      return builder;
    },
    gte: (column: string, value: unknown) => {
      filters.push({ method: "gte", column, value });
      return builder;
    },
    lte: (column: string, value: unknown) => {
      filters.push({ method: "lte", column, value });
      return builder;
    },
    returns: () => Promise.resolve(result),
  };

  createSupabaseServerClient.mockResolvedValue({ from: () => builder });

  return { filters };
}

function request(query: string): Request {
  return new Request(`https://example.test/api/mountains${query}`);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("GET /api/mountains", () => {
  it("山の一覧と件数を返す", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const response = await GET(request(""));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.count).toBe(SORTABLE_MOUNTAINS.length);
    expect(body.mountains).toHaveLength(SORTABLE_MOUNTAINS.length);
  });

  it("件数は返す配列の長さと一致する", async () => {
    stubSupabase({ data: [createMountain()], error: null });

    const body = await (await GET(request(""))).json();

    expect(body.count).toBe(body.mountains.length);
  });

  it("結果が無ければ空配列と0件を返す", async () => {
    stubSupabase({ data: [], error: null });

    const body = await (await GET(request(""))).json();

    expect(body).toEqual({ mountains: [], count: 0 });
  });

  it("クエリの条件を絞り込みへ渡す", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await GET(
      request(
        "?region=%E9%95%B7%E9%87%8E%E7%9C%8C&difficulty=%E4%B8%AD%E7%B4%9A&day_trip=false",
      ),
    );

    expect(stub.filters).toContainEqual({
      method: "eq",
      column: "region",
      value: "長野県",
    });
    expect(stub.filters).toContainEqual({
      method: "eq",
      column: "difficulty",
      value: "中級",
    });
    expect(stub.filters).toContainEqual({
      method: "eq",
      column: "day_trip_flag",
      value: false,
    });
  });

  it("標高の範囲キーを下限と上限に変換する", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await GET(request("?elevation=1000to2000"));

    expect(stub.filters).toEqual([
      { method: "gte", column: "elevation_m", value: 1000 },
      { method: "lte", column: "elevation_m", value: 2000 },
    ]);
  });

  it("未知の条件はどの項目でも一律に無視する", async () => {
    // 以前は region/difficulty が0件、elevation/day_trip が全件と挙動が割れていた。
    const stub = stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const response = await GET(
      request("?region=hoge&difficulty=hoge&elevation=hoge&day_trip=hoge"),
    );
    const body = await response.json();

    expect(stub.filters).toEqual([]);
    expect(body.count).toBe(SORTABLE_MOUNTAINS.length);
  });

  it("並び順を指定できる", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const body = await (await GET(request("?sort=elevation"))).json();

    expect(body.mountains.map((mountain: Mountain) => mountain.name)).toEqual([
      "高尾山",
      "丹沢山",
      "槍ヶ岳",
    ]);
  });

  it("未知の並び順は山名順にフォールバックする", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const fallback = await (await GET(request("?sort=hoge"))).json();
    const byName = await (await GET(request("?sort=name"))).json();

    expect(fallback.mountains).toEqual(byName.mountains);
  });

  it("取得に失敗したら500を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const response = await GET(request(""));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ error: MOUNTAIN_SEARCH_ERROR_MESSAGE });
  });

  it("エラー応答にSupabaseの詳細を含めない", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const body = await (await GET(request(""))).json();

    expect(JSON.stringify(body)).not.toContain("permission denied");
  });
});
