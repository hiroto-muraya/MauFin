import { describe, expect, it } from "vitest";
import { formatAddedDate } from "@/lib/mypage/format";

describe("formatAddedDate", () => {
  it("タイムスタンプを日付に整形する", () => {
    expect(formatAddedDate("2026-10-15T03:00:00+00:00")).toBe("2026年10月15日");
  });

  // UTCの日付をそのまま切り出すと、日本時間の朝9時より前が前日になる。
  it("日本時間へ寄せてから日付にする", () => {
    expect(formatAddedDate("2026-10-15T23:30:00+00:00")).toBe("2026年10月16日");
  });

  it("読めない値はそのまま返す", () => {
    expect(formatAddedDate("不明")).toBe("不明");
  });
});
