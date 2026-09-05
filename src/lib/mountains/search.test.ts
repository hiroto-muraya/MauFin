import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SORT } from "@/config/mountains";
import { MOUNTAIN_SEARCH_ERROR_MESSAGE } from "@/lib/mountains/messages";
import type { Mountain, SearchCriteria } from "@/lib/mountains/types";
import { createMountain, SORTABLE_MOUNTAINS } from "@/test/fixtures/mountains";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { searchMountains } = await import("@/lib/mountains/search");

type FilterCall = { method: string; column: string; value: unknown };

type SupabaseStubResult = {
  data: Mountain[] | null;
  error: { message: string } | null;
};

/**
 * Supabaseのクエリビルダーを模したスタブ。
 * どの絞り込みがどの列に対して発行されたかを記録する。
 */
function stubSupabase(result: SupabaseStubResult) {
  const filters: FilterCall[] = [];
  const selected: string[] = [];
  const tables: string[] = [];

  const builder = {
    select: (columns: string) => {
      selected.push(columns);
      return builder;
    },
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

  createSupabaseServerClient.mockResolvedValue({
    from: (table: string) => {
      tables.push(table);
      return builder;
    },
  });

  return { filters, selected, tables };
}

const EMPTY_CRITERIA: SearchCriteria = {
  region: null,
  difficulty: null,
  elevation: null,
  dayTrip: null,
  sort: DEFAULT_SORT,
};

function names(mountains: Mountain[]): string[] {
  return mountains.map((mountain) => mountain.name);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("searchMountains の絞り込み", () => {
  it("mountainsテーブルを全列取得する", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains(EMPTY_CRITERIA);

    expect(stub.tables).toEqual(["mountains"]);
    expect(stub.selected).toEqual(["*"]);
  });

  it("条件が無ければ絞り込みを発行しない", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains(EMPTY_CRITERIA);

    expect(stub.filters).toEqual([]);
  });

  it("地域と難易度を等価比較で絞り込む", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains({
      ...EMPTY_CRITERIA,
      region: "長野県",
      difficulty: "中級",
    });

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
  });

  it("1000m未満は上限だけを指定する", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains({ ...EMPTY_CRITERIA, elevation: "under1000" });

    expect(stub.filters).toEqual([
      { method: "lte", column: "elevation_m", value: 999 },
    ]);
  });

  it("1000〜2000mは下限と上限の両方を指定する", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains({ ...EMPTY_CRITERIA, elevation: "1000to2000" });

    expect(stub.filters).toEqual([
      { method: "gte", column: "elevation_m", value: 1000 },
      { method: "lte", column: "elevation_m", value: 2000 },
    ]);
  });

  it("2000m以上は下限だけを指定する", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains({ ...EMPTY_CRITERIA, elevation: "over2000" });

    expect(stub.filters).toEqual([
      { method: "gte", column: "elevation_m", value: 2001 },
    ]);
  });

  it("日帰り可否は真偽値で絞り込む", async () => {
    const dayTripPossible = stubSupabase({ data: [], error: null });
    await searchMountains({ ...EMPTY_CRITERIA, dayTrip: true });
    expect(dayTripPossible.filters).toEqual([
      { method: "eq", column: "day_trip_flag", value: true },
    ]);

    const stayRequired = stubSupabase({ data: [], error: null });
    await searchMountains({ ...EMPTY_CRITERIA, dayTrip: false });
    expect(stayRequired.filters).toEqual([
      { method: "eq", column: "day_trip_flag", value: false },
    ]);
  });

  it("日帰り可否が未指定なら絞り込まない", async () => {
    const stub = stubSupabase({ data: [], error: null });

    await searchMountains({ ...EMPTY_CRITERIA, dayTrip: null });

    expect(stub.filters).toEqual([]);
  });
});

describe("searchMountains の並び替え", () => {
  it("既定では山名で並べる", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const result = await searchMountains(EMPTY_CRITERIA);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(names(result.mountains)).toEqual(
        [...names(SORTABLE_MOUNTAINS)].sort((a, b) => a.localeCompare(b, "ja")),
      );
    }
  });

  it("標高は低い順に並べる", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const result = await searchMountains({
      ...EMPTY_CRITERIA,
      sort: "elevation",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(names(result.mountains)).toEqual(["高尾山", "丹沢山", "槍ヶ岳"]);
    }
  });

  it("標高が同じなら山名で並べる", async () => {
    stubSupabase({
      data: [
        createMountain({ id: 1, name: "武尊山", elevation_m: 2000 }),
        createMountain({ id: 2, name: "金峰山", elevation_m: 2000 }),
      ],
      error: null,
    });

    const result = await searchMountains({
      ...EMPTY_CRITERIA,
      sort: "elevation",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(names(result.mountains)).toEqual(
        ["武尊山", "金峰山"].sort((a, b) => a.localeCompare(b, "ja")),
      );
    }
  });

  it("難易度は初級から上級の順に並べる", async () => {
    stubSupabase({ data: SORTABLE_MOUNTAINS, error: null });

    const result = await searchMountains({
      ...EMPTY_CRITERIA,
      sort: "difficulty",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.mountains.map((mountain) => mountain.difficulty)).toEqual([
        "初級",
        "中級",
        "上級",
      ]);
    }
  });

  it("想定外の難易度が混ざっても並び順が壊れず末尾に来る", async () => {
    stubSupabase({
      data: [
        createMountain({ id: 1, name: "あ山", difficulty: "上級" }),
        createMountain({ id: 2, name: "い山", difficulty: "初心者" }),
        createMountain({ id: 3, name: "う山", difficulty: "初級" }),
        createMountain({ id: 4, name: "え山", difficulty: "中級" }),
      ],
      error: null,
    });

    const result = await searchMountains({
      ...EMPTY_CRITERIA,
      sort: "difficulty",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.mountains.map((mountain) => mountain.difficulty)).toEqual([
        "初級",
        "中級",
        "上級",
        "初心者",
      ]);
    }
  });

  it("難易度が同じなら山名で並べる", async () => {
    stubSupabase({
      data: [
        createMountain({ id: 1, name: "丹沢山", difficulty: "中級" }),
        createMountain({ id: 2, name: "金峰山", difficulty: "中級" }),
      ],
      error: null,
    });

    const result = await searchMountains({
      ...EMPTY_CRITERIA,
      sort: "difficulty",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(names(result.mountains)).toEqual(
        ["丹沢山", "金峰山"].sort((a, b) => a.localeCompare(b, "ja")),
      );
    }
  });

  it("取得結果の配列を破壊しない", async () => {
    const source = [...SORTABLE_MOUNTAINS];
    stubSupabase({ data: source, error: null });

    await searchMountains({ ...EMPTY_CRITERIA, sort: "elevation" });

    expect(names(source)).toEqual(names(SORTABLE_MOUNTAINS));
  });
});

describe("searchMountains の異常系", () => {
  it("取得に失敗したら理由を伏せた文言を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const result = await searchMountains(EMPTY_CRITERIA);

    expect(result).toEqual({
      ok: false,
      message: MOUNTAIN_SEARCH_ERROR_MESSAGE,
    });
    expect(result.ok === false && result.message).not.toContain(
      "permission denied",
    );
  });

  it("失敗の原因はサーバーログに残す", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    stubSupabase({ data: null, error: { message: "boom" } });

    await searchMountains(EMPTY_CRITERIA);

    expect(consoleError).toHaveBeenCalledOnce();
  });

  it("データがnullでも空の結果として扱う", async () => {
    stubSupabase({ data: null, error: null });

    const result = await searchMountains(EMPTY_CRITERIA);

    expect(result).toEqual({ ok: true, mountains: [] });
  });
});
