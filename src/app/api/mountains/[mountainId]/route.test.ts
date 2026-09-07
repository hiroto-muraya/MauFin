import { beforeEach, describe, expect, it, vi } from "vitest";
import { MOUNTAIN_DETAIL_MESSAGES } from "@/lib/mountains/messages";
import type { Mountain } from "@/lib/mountains/types";
import { createMountain } from "@/test/fixtures/mountains";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { GET } = await import("@/app/api/mountains/[mountainId]/route");

function stubSupabase(result: {
  data: Mountain | null;
  error: { message: string } | null;
}) {
  const builder = {
    select: () => builder,
    eq: () => builder,
    maybeSingle: () => Promise.resolve(result),
  };

  createSupabaseServerClient.mockResolvedValue({ from: () => builder });
}

function get(mountainId: string) {
  return GET(new Request(`https://example.test/api/mountains/${mountainId}`), {
    params: Promise.resolve({ mountainId }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("GET /api/mountains/[mountainId]", () => {
  it("山を1件返す", async () => {
    const mountain = createMountain();
    stubSupabase({ data: mountain, error: null });

    const response = await get("1");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(mountain);
  });

  it("詳細画面で使う列も返す", async () => {
    stubSupabase({ data: createMountain(), error: null });

    const body = await (await get("1")).json();

    expect(body.image_url).not.toBeUndefined();
    expect(body.map_link).not.toBeUndefined();
    expect(body.description).not.toBeUndefined();
    expect(body.route_text).not.toBeUndefined();
  });

  it("該当が無ければ404を返す", async () => {
    stubSupabase({ data: null, error: null });

    const response = await get("999");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: MOUNTAIN_DETAIL_MESSAGES.notFound,
    });
  });

  it("整数でないIDは400を返す", async () => {
    stubSupabase({ data: null, error: null });

    const response = await get("abc");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: MOUNTAIN_DETAIL_MESSAGES.invalidId,
    });
  });

  it("取得に失敗したら500を返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const response = await get("1");

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: MOUNTAIN_DETAIL_MESSAGES.unavailable,
    });
  });

  it("エラー応答にSupabaseの詳細を含めない", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubSupabase({
      data: null,
      error: { message: "permission denied for table mountains" },
    });

    const body = await (await get("1")).json();

    expect(JSON.stringify(body)).not.toContain("permission denied");
  });
});
