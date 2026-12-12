import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { POST, PUT } = await import("@/app/api/plans/[planId]/document/route");

const USER = { id: "user-1" };
const PLAN = {
  id: 3,
  user_id: USER.id,
  planned_date: "2027-01-10",
  route_text: "未定",
  accommodation_flag: false,
  accommodation_place: null,
  members: null,
  summit_time: null,
  descent_time: null,
  gear_text: null,
  mountains: { name: "高尾山" },
};

const VALID = {
  climber_name: "山田太郎",
  contact_phone: "090-0000-0000",
  emergency_contact: "家族 090-1111-1111",
};

function stubSupabase(options: {
  user?: { id: string } | null;
  plan?: unknown;
  updated?: unknown;
}) {
  const { user = USER, plan = PLAN, updated = { id: 1 } } = options;
  const update = vi.fn();

  const plansBuilder = {
    select: () => plansBuilder,
    eq: () => plansBuilder,
    maybeSingle: () => Promise.resolve({ data: plan, error: null }),
  };
  const documentsBuilder = {
    select: () => documentsBuilder,
    eq: () => documentsBuilder,
    update: (values: unknown) => {
      update(values);
      return documentsBuilder;
    },
    maybeSingle: () => Promise.resolve({ data: updated, error: null }),
  };

  createSupabaseServerClient.mockResolvedValue({
    auth: { getUser: () => Promise.resolve({ data: { user } }) },
    from: (table: string) =>
      table === "climb_plans" ? plansBuilder : documentsBuilder,
  });

  return { update };
}

function send(method: typeof PUT | typeof POST, body: unknown) {
  return method(
    new Request("https://example.test/api/plans/3/document", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ planId: "3" }) },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("PUT /api/plans/[planId]/document", () => {
  it("許可した列だけを更新し、それ以外の列は無視する", async () => {
    const { update } = stubSupabase({});

    const response = await send(PUT, {
      ...VALID,
      route_text: "表参道コース",
      id: 999,
      climb_plan_id: 42,
      pdf_url: "javascript:alert(1)",
      created_at: "2000-01-01T00:00:00Z",
      mountain_name: "改ざん",
    });

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      ...VALID,
      route_text: "表参道コース",
    });
  });

  it("送られていない列は更新しない", async () => {
    const { update } = stubSupabase({});

    await send(PUT, VALID);

    expect(Object.keys(update.mock.calls[0][0]).sort()).toEqual(
      Object.keys(VALID).sort(),
    );
  });

  it.each([
    ["null", null],
    ["配列", [VALID]],
    ["文字列", "text"],
  ])("本文が%sなら400を返す", async (_label, body) => {
    const { update } = stubSupabase({});

    const response = await send(PUT, body);

    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it("必須項目がなければ400を返す", async () => {
    const { update } = stubSupabase({});

    const response = await send(PUT, { climber_name: "山田太郎" });

    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it("未ログインなら401を返す", async () => {
    stubSupabase({ user: null });

    const response = await send(PUT, VALID);

    expect(response.status).toBe(401);
  });

  it("自分の計画でなければ404を返し、更新しない", async () => {
    const { update } = stubSupabase({ plan: null });

    const response = await send(PUT, VALID);

    expect(response.status).toBe(404);
    expect(update).not.toHaveBeenCalled();
  });

  it("計画書がまだなければ404を返す", async () => {
    stubSupabase({ updated: null });

    const response = await send(PUT, VALID);

    expect(response.status).toBe(404);
  });
});

describe("POST /api/plans/[planId]/document", () => {
  it("本文がオブジェクトでなければ400を返す", async () => {
    // 計画書がまだ無い状態(既存チェックで409にならない)にする
    stubSupabase({ updated: null });

    const response = await send(POST, null);

    expect(response.status).toBe(400);
  });
});
