import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_ROUTES } from "@/config/navigation";
import { CLIMB_RECORD_MESSAGES } from "@/lib/records/messages";
import type { ClimbRecord, ClimbRecordRequest } from "@/lib/records/types";

const { createClimbRecord, toClimbRecordFormData } = await import(
  "@/lib/records/client"
);

const PHOTO = new File(["x"], "summit.jpg", { type: "image/jpeg" });

const REQUEST: ClimbRecordRequest = {
  mountain_name: "高尾山",
  climbed_date: "2026-09-20",
  weather: "晴れ",
  comment: "山頂は混んでいた",
  photos: [PHOTO],
};

const CREATED_RECORD: ClimbRecord = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_name: "高尾山",
  climbed_date: "2026-09-20",
  weather: "晴れ",
  comment: "山頂は混んでいた",
  photos: [
    {
      id: 10,
      climb_record_id: 1,
      image_url: "https://example.com/summit.jpg",
    },
  ],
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

describe("toClimbRecordFormData", () => {
  it("APIが読むキーで値と写真を詰める", () => {
    const second = new File(["y"], "view.png", { type: "image/png" });
    const formData = toClimbRecordFormData({
      ...REQUEST,
      photos: [PHOTO, second],
    });

    expect(formData.get("mountain_name")).toBe("高尾山");
    expect(formData.get("climbed_date")).toBe("2026-09-20");
    expect(formData.get("weather")).toBe("晴れ");
    expect(formData.get("comment")).toBe("山頂は混んでいた");
    expect(
      formData.getAll("photos").map((photo) => (photo as File).name),
    ).toEqual(["summit.jpg", "view.png"]);
  });

  it("未入力の任意項目は送らない", () => {
    const formData = toClimbRecordFormData({
      ...REQUEST,
      mountain_name: null,
      comment: null,
    });

    expect(formData.has("mountain_name")).toBe(false);
    expect(formData.has("comment")).toBe(false);
  });
});

describe("createClimbRecord", () => {
  // Content-Typeを付けるとmultipartの境界文字列が失われ、APIが本文を読めなくなる。
  it("登山記録APIへmultipartでPOSTし、Content-Typeは付けない", async () => {
    const fetchMock = stubFetch(201, JSON.stringify(CREATED_RECORD));

    await createClimbRecord(REQUEST);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(API_ROUTES.records);
    expect(init.method).toBe("POST");
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.headers).toBeUndefined();
  });

  it("登録できたら記録を返す", async () => {
    stubFetch(201, JSON.stringify(CREATED_RECORD));

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({ ok: true, record: CREATED_RECORD });
  });

  it("入力の誤りはAPIの文言をそのまま返す", async () => {
    stubFetch(400, JSON.stringify({ error: "登山日は必須です" }));

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({ ok: false, message: "登山日は必須です" });
  });

  it("未ログインは再ログインを促す文言に置き換える", async () => {
    stubFetch(401, JSON.stringify({ error: "未ログインです" }));

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unauthenticated,
    });
  });

  // APIは写真のアップロードの失敗でStorageの生のエラーを返す。画面には出さない。
  it("サーバー側の失敗は生のエラーを見せずに共通の文言を返す", async () => {
    stubFetch(
      500,
      JSON.stringify({
        error: "写真のアップロードに失敗しました: Bucket not found",
      }),
    );

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unavailable,
    });
    expect(JSON.stringify(result)).not.toContain("Bucket not found");
  });

  it("JSONでない応答でも共通の文言を返す", async () => {
    stubFetch(502, "<html>Bad Gateway</html>");

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unavailable,
    });
  });

  it("通信自体が失敗したら共通の文言を返す", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await createClimbRecord(REQUEST);

    expect(result).toEqual({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unavailable,
    });
  });
});
