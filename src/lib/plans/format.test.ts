import { describe, expect, it } from "vitest";
import { formatPlanTime } from "@/lib/plans/format";

describe("formatPlanTime", () => {
  it("秒付きの時刻を HH:MM で表す", () => {
    expect(formatPlanTime("10:30:00")).toBe("10:30");
  });

  it("未設定は「指定なし」と表す", () => {
    expect(formatPlanTime(null)).toBe("指定なし");
  });
});
