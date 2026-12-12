import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { POST } = await import("@/app/api/records/route");

const USER = { id: "user-1" };
const RECORD = { id: 5, user_id: USER.id };

function stubSupabase(user: { id: string } | null = USER) {
  const upload = vi.fn().mockResolvedValue({ error: null });
  const photoInsert = vi.fn();

  const recordsBuilder = {
    insert: () => recordsBuilder,
    select: () => recordsBuilder,
    single: () => Promise.resolve({ data: RECORD, error: null }),
  };
  const photosBuilder = {
    insert: (rows: unknown) => {
      photoInsert(rows);
      return photosBuilder;
    },
    select: () => Promise.resolve({ data: [], error: null }),
  };

  createSupabaseServerClient.mockResolvedValue({
    auth: { getUser: () => Promise.resolve({ data: { user } }) },
    storage: {
      from: () => ({
        upload,
        getPublicUrl: (path: string) => ({
          data: { publicUrl: `https://storage.test/${path}` },
        }),
      }),
    },
    from: (table: string) =>
      table === "climb_records" ? recordsBuilder : photosBuilder,
  });

  return { upload, photoInsert };
}

function photo(name: string, type: string, bytes = 10) {
  return new File([new Uint8Array(bytes)], name, { type });
}

function post(photos: File[]) {
  const formData = new FormData();
  formData.set("climbed_date", "2026-12-01");
  formData.set("weather", "晴れ");
  for (const file of photos) {
    formData.append("photos", file, file.name);
  }
  return POST(
    new Request("https://example.test/api/records", {
      method: "POST",
      body: formData,
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/records の写真の検証", () => {
  it("未ログインなら401を返す", async () => {
    stubSupabase(null);

    const response = await post([photo("a.jpg", "image/jpeg")]);

    expect(response.status).toBe(401);
  });

  it("写真は10枚まで。11枚なら400を返し、アップロードしない", async () => {
    const { upload } = stubSupabase();
    const photos = Array.from({ length: 11 }, (_, i) =>
      photo(`${i}.jpg`, "image/jpeg"),
    );

    const response = await post(photos);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("10枚ちょうどなら受け付ける", async () => {
    const { upload } = stubSupabase();
    const photos = Array.from({ length: 10 }, (_, i) =>
      photo(`${i}.jpg`, "image/jpeg"),
    );

    const response = await post(photos);

    expect(response.status).toBe(201);
    expect(upload).toHaveBeenCalledTimes(10);
  });

  it.each([
    ["SVG", "x.svg", "image/svg+xml"],
    ["HTML", "x.html", "text/html"],
    ["MIMEタイプなし", "x.jpg", ""],
  ])("%s は400を返し、アップロードしない", async (_label, name, type) => {
    const { upload } = stubSupabase();

    const response = await post([photo(name, type)]);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("1枚が10MBを超えたら400を返す", async () => {
    const { upload } = stubSupabase();

    const response = await post([
      photo("big.jpg", "image/jpeg", 10 * 1024 * 1024 + 1),
    ]);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("ちょうど10MBは受け付ける", async () => {
    stubSupabase();

    const response = await post([
      photo("ok.jpg", "image/jpeg", 10 * 1024 * 1024),
    ]);

    expect(response.status).toBe(201);
  });

  it("保存先の拡張子はファイル名ではなくMIMEタイプから決める", async () => {
    const { upload } = stubSupabase();

    const response = await post([photo("evil.html/../x.php", "image/png")]);

    expect(response.status).toBe(201);
    const [path, , options] = upload.mock.calls[0];
    expect(path).toMatch(new RegExp(`^${USER.id}/[0-9a-f-]{36}\\.png$`));
    expect(options).toEqual({ contentType: "image/png" });
  });

  it("HEIC形式も受け付ける", async () => {
    const { upload } = stubSupabase();

    const response = await post([photo("IMG_0001.HEIC", "image/heic")]);

    expect(response.status).toBe(201);
    expect(upload.mock.calls[0][0]).toMatch(/\.heic$/);
  });
});
