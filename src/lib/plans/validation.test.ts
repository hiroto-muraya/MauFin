import { describe, expect, it } from "vitest";
import { TIME_UNSPECIFIED_VALUE } from "@/config/plans";
import type { ClimbPlanFormValues } from "@/lib/plans/formState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import { CLIMB_PLAN_FIELD_MESSAGES } from "@/lib/plans/messages";
import {
  validateAccommodationPlace,
  validateClimbPlanForm,
  validatePlannedDate,
  validatePlanTime,
} from "@/lib/plans/validation";

const TODAY = "2026-09-15";

function createValues(
  overrides: Partial<ClimbPlanFormValues> = {},
): ClimbPlanFormValues {
  return {
    plannedDate: TODAY,
    routeText: "",
    accommodation: "false",
    accommodationPlace: "",
    members: "",
    summitTime: "09:00",
    descentTime: "15:00",
    gearText: "",
    ...overrides,
  };
}

describe("validatePlannedDate", () => {
  it("未入力は必須のエラーにする", () => {
    expect(validatePlannedDate("", TODAY)).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDateRequired,
    );
  });

  it("日付の形式でなければエラーにする", () => {
    expect(validatePlannedDate("2026/09/15", TODAY)).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDateInvalid,
    );
  });

  it("過去日はエラーにする（仕様書7-1）", () => {
    expect(validatePlannedDate("2026-09-14", TODAY)).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDatePast,
    );
  });

  it("当日は選べる", () => {
    expect(validatePlannedDate(TODAY, TODAY)).toBeNull();
  });

  it("未来日は選べる", () => {
    expect(validatePlannedDate("2027-01-01", TODAY)).toBeNull();
  });

  // 年をまたぐ比較で桁数の少ない側が大きいと判定されないことの確認。
  it("年をまたいでも前後を取り違えない", () => {
    expect(validatePlannedDate("2025-12-31", TODAY)).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDatePast,
    );
  });
});

describe("validateAccommodationPlace", () => {
  it("宿泊するのに場所が無ければエラーにする（仕様書7-1）", () => {
    expect(validateAccommodationPlace(true, "")).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.accommodationPlaceRequired,
    );
  });

  it("空白だけの入力も未入力として扱う", () => {
    expect(validateAccommodationPlace(true, "   ")).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.accommodationPlaceRequired,
    );
  });

  it("宿泊しない場合は空でもよい", () => {
    expect(validateAccommodationPlace(false, "")).toBeNull();
  });

  it("宿泊する場合に場所があれば通る", () => {
    expect(validateAccommodationPlace(true, "槍ヶ岳山荘")).toBeNull();
  });
});

describe("validatePlanTime", () => {
  it("選択肢の時刻は通す", () => {
    expect(validatePlanTime("09:30")).toBeNull();
  });

  it("指定なしと未選択は任意項目として通す", () => {
    expect(validatePlanTime(TIME_UNSPECIFIED_VALUE)).toBeNull();
    expect(validatePlanTime("")).toBeNull();
  });

  it("30分刻みでない時刻はエラーにする", () => {
    expect(validatePlanTime("09:15")).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.timeInvalid,
    );
  });
});

describe("validateClimbPlanForm", () => {
  it("問題が無ければ空を返す", () => {
    expect(validateClimbPlanForm(createValues(), TODAY, false)).toEqual({});
  });

  it("エラーは入力名をキーにして返す", () => {
    const fieldErrors = validateClimbPlanForm(
      createValues({ plannedDate: "2026-09-01", summitTime: "09:15" }),
      TODAY,
      false,
    );

    expect(fieldErrors[PLAN_FIELD.plannedDate]).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.plannedDatePast,
    );
    expect(fieldErrors[PLAN_FIELD.summitTime]).toBe(
      CLIMB_PLAN_FIELD_MESSAGES.timeInvalid,
    );
  });

  it("宿泊するときだけ宿泊場所を見る", () => {
    const values = createValues({ accommodation: "true" });

    expect(
      validateClimbPlanForm(values, TODAY, true)[PLAN_FIELD.accommodationPlace],
    ).toBe(CLIMB_PLAN_FIELD_MESSAGES.accommodationPlaceRequired);
    expect(
      validateClimbPlanForm(values, TODAY, false)[
        PLAN_FIELD.accommodationPlace
      ],
    ).toBeUndefined();
  });

  it("登山ルート・メンバー・持ち物は未入力でも通す（仕様書7-1）", () => {
    const fieldErrors = validateClimbPlanForm(
      createValues({ routeText: "", members: "", gearText: "" }),
      TODAY,
      false,
    );

    expect(fieldErrors).toEqual({});
  });
});
