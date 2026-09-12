import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Mountain } from "@/lib/mountains/types";
import { createMountain } from "@/test/fixtures/mountains";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { findMountain, parseMountainId } = await import(
  "@/lib/mountains/detail"
);

type FilterCall = { column: string; value: unknown };

/** 1件取得のクエリビルダーを模したスタブ。どの行を引きに行ったかを記録する。 */
function stubSupabase(result: {
  data: Mountain | null;
  error: { message: string } | null;
}) {
  const filters: FilterCall[] = [];
  const tables: string[] = [];

  const builder = {
    select: () => builder,
    eq: (column: string, value: unknown) => {
      filters.push({ column, value });
      return builder;
    },
    maybeSingle: () => Promise.resolve(result),
  };

  createSupabaseServerClient.mockResolvedValue({
    from: (table: string) => {
      tables.push(table);
      return builder;
    },
  });

  return { filters, tables };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("parseMountainId", () => {
  it("10進の整数を受け付ける", () => {
    expect(parseMountainId("1")).toBe(1);
    expect(parseMountainId("42")).toBe(42);
  });

  // Number() はこれらも数値にしてしまい、URLと問い合わせる行がずれる。
  it.each(["", " ", "1.5", " 1 ", "0x10", "1e3", "-1", "abc", "1a"])(
    "%s は整数として扱わない",
    (value) => {
      expect(parseMountainId(value)).toBeNull();
    },
  );

  it("安全に扱えない大きさの数値は受け付けない", () => {
    expect(parseMountainId("9".repeat(20))).toBeNull();
  });
});

describe("findMountain", () => {
  it("IDに一致する山を返す", async () => {
    const mountain = createMountain({ id: 8, name: "槍ヶ岳" });
    const stub = stubSupabase({ data: mountain, error: null });

    const result = await findMountain("8");

    expect(result).toEqual({ ok: true, mountain });
    expect(stub.tables).toEqual(["mountains"]);
    expect(stub.filters).toEqual([{ column: "id", value: 8 }]);
  });

  it("該当が無ければ notFound を返す", async () => {
    stubSupabase({ data: null, error: null });

    expect(await findMountain("999")).toEqual({ ok: false, reason: "notFound" });
  });

  it("不正なIDでは問い合わせない", async () => {
    const stub = stubSupabase({ data: null, error: null });

    expect(await findMountain("abc")).toEqual({
      ok: false,
      reason: "invalidId",
    });
    expect(stub.tables).toEqual([]);
  });

  it("取得に失敗したら unavailable を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    expect(await findMountain("1")).toEqual({
      ok: false,
      reason: "unavailable",
    });
  });

  it("失敗の戻り値にSupabaseの詳細を含めない", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const result = await findMountain("1");

    expect(JSON.stringify(result)).not.toContain("permission denied");
  });
});
