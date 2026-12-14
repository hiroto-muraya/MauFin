import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createInitialClimbRecordFormState,
  RECORD_FIELD,
} from "@/lib/records/formState";
import {
  CLIMB_RECORD_FIELD_MESSAGES,
  CLIMB_RECORD_MESSAGES,
} from "@/lib/records/messages";
import type { ClimbRecord } from "@/lib/records/types";

const { createClimbRecord } = vi.hoisted(() => ({
  createClimbRecord: vi.fn(),
}));

vi.mock("@/lib/records/client", () => ({ createClimbRecord }));

const { submitClimbRecord } = await import("@/lib/records/formAction");

/** 当日を過ぎない日付。未来日の判定は validation.test.ts で見る。 */
const PAST_DATE = "2020-08-01";

const PHOTO = new File(["x"], "summit.jpg", { type: "image/jpeg" });

const CREATED_RECORD: ClimbRecord = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_id: 1,
  mountain_name: "高尾山",
  climbed_date: PAST_DATE,
  weather: "晴れ",
  comment: null,
  photos: [],
};

const INITIAL_STATE = createInitialClimbRecordFormState(PAST_DATE);

function createFormData(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const fields: Record<string, string> = {
    [RECORD_FIELD.mountainId]: "1",
    [RECORD_FIELD.climbedDate]: PAST_DATE,
    [RECORD_FIELD.weather]: "晴れ",
    [RECORD_FIELD.comment]: "",
    ...overrides,
  };

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

function submit(
  overrides: Record<string, string> = {},
  photos: File[] = [PHOTO],
) {
  return submitClimbRecord(photos, INITIAL_STATE, createFormData(overrides));
}

beforeEach(() => {
  vi.clearAllMocks();
  createClimbRecord.mockResolvedValue({ ok: true, record: CREATED_RECORD });
});

describe("submitClimbRecord", () => {
  it("入力値と写真をAPIへ送る内容に変換して渡す", async () => {
    await submit({
      [RECORD_FIELD.mountainId]: "12",
      [RECORD_FIELD.weather]: "雪",
      [RECORD_FIELD.comment]: "樹氷がきれいだった",
    });

    expect(createClimbRecord).toHaveBeenCalledWith({
      mountain_id: 12,
      climbed_date: PAST_DATE,
      weather: "雪",
      comment: "樹氷がきれいだった",
      photos: [PHOTO],
    });
  });

  it("コメントが未入力ならnullで渡す", async () => {
    await submit({ [RECORD_FIELD.comment]: "" });

    expect(createClimbRecord).toHaveBeenCalledWith(
      expect.objectContaining({ comment: null }),
    );
  });

  it("山が未選択ならAPIを呼ばずに項目のエラーを返す", async () => {
    const state = await submit({ [RECORD_FIELD.mountainId]: "" });

    expect(createClimbRecord).not.toHaveBeenCalled();
    expect(state.fieldErrors).toEqual({
      [RECORD_FIELD.mountainId]: CLIMB_RECORD_FIELD_MESSAGES.mountainRequired,
    });
  });

  it("写真が無ければAPIを呼ばずに項目のエラーを返す", async () => {
    const state = await submit({}, []);

    expect(createClimbRecord).not.toHaveBeenCalled();
    expect(state.fieldErrors).toEqual({
      [RECORD_FIELD.photos]: CLIMB_RECORD_FIELD_MESSAGES.photosRequired,
    });
  });

  it("天候が未選択ならAPIを呼ばずに項目のエラーを返す", async () => {
    const state = await submit({ [RECORD_FIELD.weather]: "" });

    expect(createClimbRecord).not.toHaveBeenCalled();
    expect(state.fieldErrors).toEqual({
      [RECORD_FIELD.weather]: CLIMB_RECORD_FIELD_MESSAGES.weatherRequired,
    });
  });

  it("検証で止めたときは入力を保つ", async () => {
    const state = await submit(
      { [RECORD_FIELD.comment]: "書きかけのコメント" },
      [],
    );

    expect(state.values.comment).toBe("書きかけのコメント");
  });

  it("登録に失敗したらフォーム全体のエラーにし、入力を保つ", async () => {
    createClimbRecord.mockResolvedValue({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unavailable,
    });

    const state = await submit({ [RECORD_FIELD.mountainId]: "12" });

    expect(state.formError).toBe(CLIMB_RECORD_MESSAGES.unavailable);
    expect(state.createdRecord).toBeNull();
    expect(state.values.mountainId).toBe("12");
  });

  // 同じ記録を二重に登録しないよう、続けて別の記録を書ける状態に戻す。
  it("登録できたら記録を返し、入力を初期値へ戻す", async () => {
    const state = await submit({
      [RECORD_FIELD.mountainId]: "12",
      [RECORD_FIELD.comment]: "楽しかった",
    });

    expect(state.createdRecord).toEqual(CREATED_RECORD);
    expect(state.formError).toBeNull();
    expect(state.values.mountainId).toBe("");
    expect(state.values.weather).toBe("");
    expect(state.values.comment).toBe("");
  });
});
