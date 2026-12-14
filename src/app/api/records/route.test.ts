import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClient } = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));

const { POST } = await import("@/app/api/records/route");

const USER = { id: "user-1" };
const RECORD = { id: 5, user_id: USER.id };

const MOUNTAIN = { id: 7, name: "高尾山" };

function stubSupabase(
  user: { id: string } | null = USER,
  mountain: { id: number; name: string } | null = MOUNTAIN,
) {
  const upload = vi.fn().mockResolvedValue({ error: null });
  const photoInsert = vi.fn();
  const recordInsert = vi.fn();

  const mountainsBuilder = {
    select: () => mountainsBuilder,
    eq: () => mountainsBuilder,
    maybeSingle: () => Promise.resolve({ data: mountain, error: null }),
  };
  const recordsBuilder = {
    insert: (row: unknown) => {
      recordInsert(row);
      return recordsBuilder;
    },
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
    from: (table: string) => {
      if (table === "mountains") return mountainsBuilder;
      return table === "climb_records" ? recordsBuilder : photosBuilder;
    },
  });

  return { upload, photoInsert, recordInsert };
}

function photo(name: string, type: string, bytes = 10) {
  return new File([new Uint8Array(bytes)], name, { type });
}

function post(photos: File[], mountainId: string | null = "7") {
  const formData = new FormData();
  if (mountainId !== null) {
    formData.set("mountain_id", mountainId);
  }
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

  it("写真は3枚まで。4枚なら400を返し、アップロードしない", async () => {
    const { upload } = stubSupabase();
    const photos = Array.from({ length: 4 }, (_, i) =>
      photo(`${i}.jpg`, "image/jpeg"),
    );

    const response = await post(photos);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("3枚ちょうどなら受け付ける", async () => {
    const { upload } = stubSupabase();
    const photos = Array.from({ length: 3 }, (_, i) =>
      photo(`${i}.jpg`, "image/jpeg"),
    );

    const response = await post(photos);

    expect(response.status).toBe(201);
    expect(upload).toHaveBeenCalledTimes(3);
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

  it("写真の合計が4MBを超えたら400を返す", async () => {
    const { upload } = stubSupabase();
    const MB = 1024 * 1024;

    const response = await post([
      photo("a.jpg", "image/jpeg", 2 * MB),
      photo("b.jpg", "image/jpeg", 2 * MB + 1),
    ]);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("1枚で4MBを超えても400を返す", async () => {
    const { upload } = stubSupabase();

    const response = await post([
      photo("big.jpg", "image/jpeg", 4 * 1024 * 1024 + 1),
    ]);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
  });

  it("合計がちょうど4MBなら受け付ける", async () => {
    stubSupabase();
    const MB = 1024 * 1024;

    const response = await post([
      photo("a.jpg", "image/jpeg", 2 * MB),
      photo("b.jpg", "image/jpeg", 2 * MB),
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

describe("POST /api/records の山の検証", () => {
  it.each([
    ["未指定", null],
    ["空文字", ""],
    ["数字でない値", "abc"],
    ["小数", "1.5"],
  ])("山が%sなら400を返し、アップロードしない", async (_label, value) => {
    const { upload, recordInsert } = stubSupabase();

    const response = await post([photo("a.jpg", "image/jpeg")], value);

    expect(response.status).toBe(400);
    expect(upload).not.toHaveBeenCalled();
    expect(recordInsert).not.toHaveBeenCalled();
  });

  it("存在しない山なら404を返し、アップロードしない", async () => {
    const { upload, recordInsert } = stubSupabase(USER, null);

    const response = await post([photo("a.jpg", "image/jpeg")], "999");

    expect(response.status).toBe(404);
    expect(upload).not.toHaveBeenCalled();
    expect(recordInsert).not.toHaveBeenCalled();
  });

  it("山のidと、登録時点の山名を記録に保存する", async () => {
    const { recordInsert } = stubSupabase();

    const response = await post([photo("a.jpg", "image/jpeg")]);

    expect(response.status).toBe(201);
    expect(recordInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER.id,
        mountain_id: 7,
        mountain_name: "高尾山",
      }),
    );
  });
});
