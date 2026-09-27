import { describe, expect, it } from "vitest";
import { formatPlanDate, toPlanDateValue } from "@/lib/plans/date";

describe("toPlanDateValue", () => {
  it("YYYY-MM-DD で返す", () => {
    expect(toPlanDateValue(new Date("2026-09-15T03:00:00Z"))).toBe(
      "2026-09-15",
    );
  });

  // UTCへ寄せると日本時間の朝9時より前が前日になる。当日を過去日と判定させないための確認。
  it("日本時間の未明でもその日の日付になる", () => {
    expect(toPlanDateValue(new Date("2026-09-14T16:30:00Z"))).toBe(
      "2026-09-15",
    );
  });

  it("日本時間の深夜でも日付が翌日へ進まない", () => {
    expect(toPlanDateValue(new Date("2026-09-15T14:59:00Z"))).toBe(
      "2026-09-15",
    );
  });

  it("月日は2桁に揃える", () => {
    expect(toPlanDateValue(new Date("2026-01-05T12:00:00Z"))).toBe(
      "2026-01-05",
    );
  });

  it("時間帯を指定できる", () => {
    expect(toPlanDateValue(new Date("2026-09-15T02:00:00Z"), "UTC")).toBe(
      "2026-09-15",
    );
    expect(
      toPlanDateValue(new Date("2026-09-15T02:00:00Z"), "America/New_York"),
    ).toBe("2026-09-14");
  });
});

describe("formatPlanDate", () => {
  it("年月日で表し、先頭の0は付けない", () => {
    expect(formatPlanDate("2026-09-05")).toBe("2026年9月5日");
  });

  it("日付の形でなければそのまま返す", () => {
    expect(formatPlanDate("未定")).toBe("未定");
  });
});
