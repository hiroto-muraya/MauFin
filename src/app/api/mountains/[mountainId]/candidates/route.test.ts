import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { POST } = await import(
  "@/app/api/mountains/[mountainId]/candidates/route"
);

type Result = {
  data: unknown;
  error: { message: string; code?: string } | null;
};

const USER = { id: "user-1" };

const CANDIDATE = {
  id: 10,
  user_id: USER.id,
  mountain_id: 1,
  created_at: "2026-11-10T00:00:00+00:00",
};

function stubSupabase(options: {
  user?: { id: string } | null;
  mountain?: Result;
  existing?: Result;
  insert?: Result;
}) {
  const {
    user = USER,
    mountain = { data: { id: 1 }, error: null },
    existing = { data: null, error: null },
    insert = { data: CANDIDATE, error: null },
  } = options;
  const inserted = vi.fn();

  const mountainsBuilder = {
    select: () => mountainsBuilder,
    eq: () => mountainsBuilder,
    maybeSingle: () => Promise.resolve(mountain),
  };
  const candidatesBuilder = {
    select: () => candidatesBuilder,
    eq: () => candidatesBuilder,
    limit: () => candidatesBuilder,
    maybeSingle: () => Promise.resolve(existing),
    insert: (values: unknown) => {
      inserted(values);
      return candidatesBuilder;
    },
    single: () => Promise.resolve(insert),
  };

  createSupabaseServerClient.mockResolvedValue({
    auth: { getUser: () => Promise.resolve({ data: { user } }) },
    from: (table: string) =>
      table === "mountains" ? mountainsBuilder : candidatesBuilder,
  });

  return { inserted };
}

function post(mountainId: string) {
  return POST(
    new Request(`https://example.test/api/mountains/${mountainId}/candidates`, {
      method: "POST",
    }),
    { params: Promise.resolve({ mountainId }) },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/mountains/[mountainId]/candidates", () => {
  it("候補を追加し、作成した行を201で返す", async () => {
    const { inserted } = stubSupabase({});

    const response = await post("1");

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(CANDIDATE);
    expect(inserted).toHaveBeenCalledWith({ user_id: USER.id, mountain_id: 1 });
  });

  it("整数でないIDは400を返す", async () => {
    stubSupabase({});

    const response = await post("abc");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "不正な山IDです" });
  });

  it("未ログインなら401を返す", async () => {
    stubSupabase({ user: null });

    const response = await post("1");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "未ログインです" });
  });

  it("山が無ければ404を返す", async () => {
    const { inserted } = stubSupabase({
      mountain: { data: null, error: null },
    });

    const response = await post("999");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "山が見つかりません" });
    expect(inserted).not.toHaveBeenCalled();
  });

  it("同じ山がすでに候補にあれば409を返す", async () => {
    const { inserted } = stubSupabase({
      existing: { data: { id: 10 }, error: null },
    });

    const response = await post("1");

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "この山はすでに登山候補に追加されています",
    });
    expect(inserted).not.toHaveBeenCalled();
  });

  it("追加時に一意制約違反になったら409を返す", async () => {
    stubSupabase({
      insert: { data: null, error: { message: "duplicate", code: "23505" } },
    });

    const response = await post("1");

    expect(response.status).toBe(409);
  });

  it("DBエラーは500を返す", async () => {
    stubSupabase({
      mountain: { data: null, error: { message: "db error" } },
    });

    const response = await post("1");

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "db error" });
  });
});
