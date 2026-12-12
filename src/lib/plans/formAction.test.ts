import { beforeEach, describe, expect, it, vi } from "vitest";
import { TIME_UNSPECIFIED_VALUE } from "@/config/plans";
import {
  createInitialClimbPlanFormState,
  PLAN_FIELD,
} from "@/lib/plans/formState";
import {
  CLIMB_PLAN_FIELD_MESSAGES,
  CLIMB_PLAN_MESSAGES,
} from "@/lib/plans/messages";
import type { ClimbPlan } from "@/lib/plans/types";

const { createClimbPlan } = vi.hoisted(() => ({ createClimbPlan: vi.fn() }));

vi.mock("@/lib/plans/client", () => ({ createClimbPlan }));

const { submitClimbPlan } = await import("@/lib/plans/formAction");

/** 当日を過ぎない日付。過去日の判定は validation.test.ts で見る。 */
const FUTURE_DATE = "2099-08-01";

const CREATED_PLAN: ClimbPlan = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_id: 1,
  planned_date: FUTURE_DATE,
  route_text: "未定",
  accommodation_flag: false,
  accommodation_place: null,
  members: null,
  summit_time: null,
  descent_time: null,
  gear_text: null,
};

const INITIAL_STATE = createInitialClimbPlanFormState(FUTURE_DATE);

function createFormData(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const fields: Record<string, string> = {
    [PLAN_FIELD.plannedDate]: FUTURE_DATE,
    [PLAN_FIELD.routeText]: "",
    [PLAN_FIELD.accommodationFlag]: "false",
    [PLAN_FIELD.members]: "",
    [PLAN_FIELD.summitTime]: "09:00",
    [PLAN_FIELD.descentTime]: "15:00",
    [PLAN_FIELD.gearText]: "",
    ...overrides,
  };

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

function submit(overrides: Record<string, string> = {}) {
  return submitClimbPlan(1, INITIAL_STATE, createFormData(overrides));
}

beforeEach(() => {
  vi.clearAllMocks();
  createClimbPlan.mockResolvedValue({ ok: true, plan: CREATED_PLAN });
});

describe("submitClimbPlan", () => {
  it("入力値をAPIの本文へ変換して渡す", async () => {
    await submit({
      [PLAN_FIELD.routeText]: "  1号路  ",
      [PLAN_FIELD.members]: "山田太郎",
      [PLAN_FIELD.gearText]: "レインウェア",
    });

    expect(createClimbPlan).toHaveBeenCalledWith(1, {
      planned_date: FUTURE_DATE,
      route_text: "1号路",
      accommodation_flag: false,
      accommodation_place: null,
      members: "山田太郎",
      summit_time: "09:00",
      descent_time: "15:00",
      gear_text: "レインウェア",
    });
  });

  // 未入力のときAPIが「未定」を入れるため、画面側で既定値を作らない。
  it("登山ルートが未入力なら空のまま送る", async () => {
    await submit({ [PLAN_FIELD.routeText]: "   " });

    expect(createClimbPlan.mock.calls[0][1].route_text).toBe("");
  });

  it("任意項目の未入力はnullで送る", async () => {
    await submit();

    const body = createClimbPlan.mock.calls[0][1];
    expect(body.members).toBeNull();
    expect(body.gear_text).toBeNull();
  });

  it("「指定なし」の時刻はnullで送る", async () => {
    await submit({
      [PLAN_FIELD.summitTime]: TIME_UNSPECIFIED_VALUE,
      [PLAN_FIELD.descentTime]: TIME_UNSPECIFIED_VALUE,
    });

    const body = createClimbPlan.mock.calls[0][1];
    expect(body.summit_time).toBeNull();
    expect(body.descent_time).toBeNull();
  });

  it("宿泊するなら宿泊場所を送る", async () => {
    await submit({
      [PLAN_FIELD.accommodationFlag]: "true",
      [PLAN_FIELD.accommodationPlace]: "槍ヶ岳山荘",
    });

    const body = createClimbPlan.mock.calls[0][1];
    expect(body.accommodation_flag).toBe(true);
    expect(body.accommodation_place).toBe("槍ヶ岳山荘");
  });

  // 入力後に「宿泊しない」へ戻した場合、残った文字は計画に残さない。
  it("宿泊しないなら宿泊場所を送らない", async () => {
    await submit({
      [PLAN_FIELD.accommodationFlag]: "false",
      [PLAN_FIELD.accommodationPlace]: "槍ヶ岳山荘",
    });

    expect(createClimbPlan.mock.calls[0][1].accommodation_place).toBeNull();
  });

  it("入力に誤りがあればAPIを呼ばず、項目ごとにエラーを返す", async () => {
    const state = await submit({ [PLAN_FIELD.plannedDate]: "2000-01-01" });

    expect(createClimbPlan).not.toHaveBeenCalled();
    expect(state.fieldErrors[PLAN_FIELD.plannedDate]).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDatePast,
    );
    expect(state.formError).toBeNull();
    expect(state.createdPlan).toBeNull();
  });

  it("宿泊するのに場所が無ければAPIを呼ばない", async () => {
    const state = await submit({
      [PLAN_FIELD.accommodationFlag]: "true",
      [PLAN_FIELD.accommodationPlace]: "",
    });

    expect(createClimbPlan).not.toHaveBeenCalled();
    expect(state.fieldErrors[PLAN_FIELD.accommodationPlace]).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.accommodationPlaceRequired,
    );
  });

  it("入力し直せるよう、失敗しても入力値を返す", async () => {
    const state = await submit({
      [PLAN_FIELD.plannedDate]: "2000-01-01",
      [PLAN_FIELD.members]: "山田太郎",
    });

    expect(state.values.members).toBe("山田太郎");
    expect(state.values.plannedDate).toBe("2000-01-01");
  });

  it("APIが失敗したらフォーム全体のエラーにする", async () => {
    createClimbPlan.mockResolvedValue({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unavailable,
    });

    const state = await submit();

    expect(state.formError).toBe(CLIMB_PLAN_MESSAGES.unavailable);
    expect(state.fieldErrors).toEqual({});
    expect(state.createdPlan).toBeNull();
  });

  it("登録できたら計画を返す", async () => {
    const state = await submit();

    expect(state.createdPlan).toEqual(CREATED_PLAN);
    expect(state.formError).toBeNull();
    expect(state.fieldErrors).toEqual({});
  });
});
