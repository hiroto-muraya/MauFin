import { describe, expect, it } from "vitest";
import {
  ACCOMMODATION_OPTIONS,
  buildStepTimes,
  DEFAULT_ACCOMMODATION_VALUE,
  DEFAULT_DESCENT_TIME,
  DEFAULT_SUMMIT_TIME,
  isPlanTime,
  PLAN_TIMES,
  TIME_STEP_MINUTES,
} from "@/config/plans";

describe("時刻の選択肢", () => {
  it("00:00から23:30まで30分刻みで並ぶ", () => {
    expect(PLAN_TIMES).toHaveLength(48);
    expect(PLAN_TIMES.at(0)).toBe("00:00");
    expect(PLAN_TIMES.at(1)).toBe("00:30");
    expect(PLAN_TIMES.at(-1)).toBe("23:30");
  });

  // APIは `HH:MM` 以外を受け付けない。1桁の時刻が混ざると登録できなくなる。
  it("すべて2桁ずつに揃っている", () => {
    for (const time of PLAN_TIMES) {
      expect(time).toMatch(/^([01]\d|2[0-3]):(00|30)$/);
    }
  });

  it("刻み幅を変えると選択肢の数も変わる", () => {
    expect(buildStepTimes(60)).toHaveLength(24);
    expect(buildStepTimes(60).at(1)).toBe("01:00");
  });

  it("刻みは30分", () => {
    expect(TIME_STEP_MINUTES).toBe(30);
  });

  it("選択肢にある時刻だけを認める", () => {
    expect(isPlanTime("09:00")).toBe(true);
    expect(isPlanTime("09:15")).toBe(false);
    expect(isPlanTime("9:00")).toBe(false);
    expect(isPlanTime("")).toBe(false);
  });

  it("初期値は選択肢に含まれる", () => {
    expect(isPlanTime(DEFAULT_SUMMIT_TIME)).toBe(true);
    expect(isPlanTime(DEFAULT_DESCENT_TIME)).toBe(true);
  });
});

describe("宿泊の選択肢", () => {
  it("初期値は宿泊しない（仕様書7-1）", () => {
    expect(DEFAULT_ACCOMMODATION_VALUE).toBe("false");
    expect(
      ACCOMMODATION_OPTIONS.some(
        (option) => option.value === DEFAULT_ACCOMMODATION_VALUE,
      ),
    ).toBe(true);
  });
});
