import { describe, expect, it } from "vitest";
import { DEFAULT_SORT } from "@/config/mountains";
import {
  describeCriteria,
  formatDayTrip,
  formatElevation,
  formatStandardTime,
  toSafeHttpUrl,
} from "@/lib/mountains/format";
import type { SearchCriteria } from "@/lib/mountains/types";

const EMPTY_CRITERIA: SearchCriteria = {
  region: null,
  difficulty: null,
  elevation: null,
  dayTrip: null,
  sort: DEFAULT_SORT,
};

describe("formatStandardTime", () => {
  it("1時間未満は分だけで表す", () => {
    expect(formatStandardTime(0)).toBe("約0分");
    expect(formatStandardTime(30)).toBe("約30分");
    expect(formatStandardTime(59)).toBe("約59分");
  });

  it("ちょうどの時間は分を省く", () => {
    expect(formatStandardTime(60)).toBe("約1時間");
    expect(formatStandardTime(120)).toBe("約2時間");
    expect(formatStandardTime(600)).toBe("約10時間");
    expect(formatStandardTime(960)).toBe("約16時間");
  });

  it("端数がある場合は分も出す", () => {
    expect(formatStandardTime(90)).toBe("約1時間30分");
    expect(formatStandardTime(61)).toBe("約1時間1分");
    expect(formatStandardTime(961)).toBe("約16時間1分");
  });

  it("投入済みの山のデータを想定どおり整形する", () => {
    expect(formatStandardTime(120)).toBe("約2時間");
    expect(formatStandardTime(420)).toBe("約7時間");
    expect(formatStandardTime(900)).toBe("約15時間");
  });
});

describe("formatElevation", () => {
  it("メートルを付ける", () => {
    expect(formatElevation(599)).toBe("599m");
    expect(formatElevation(3190)).toBe("3190m");
  });
});

describe("formatDayTrip", () => {
  it("真偽値を日本語にする", () => {
    expect(formatDayTrip(true)).toBe("日帰り可");
    expect(formatDayTrip(false)).toBe("日帰り不可");
  });
});

describe("describeCriteria", () => {
  it("条件が無ければ「条件指定なし」を返す", () => {
    expect(describeCriteria(EMPTY_CRITERIA)).toEqual(["条件指定なし"]);
  });

  it("並び順だけでは条件とみなさない", () => {
    expect(describeCriteria({ ...EMPTY_CRITERIA, sort: "elevation" })).toEqual([
      "条件指定なし",
    ]);
  });

  it("指定した条件だけを並べる", () => {
    expect(describeCriteria({ ...EMPTY_CRITERIA, region: "長野県" })).toEqual([
      "長野県",
    ]);
  });

  it("地域・難易度・標高・日帰り可否の順に並べる", () => {
    expect(
      describeCriteria({
        region: "長野県",
        difficulty: "中級",
        elevation: "over2000",
        dayTrip: false,
        sort: DEFAULT_SORT,
      }),
    ).toEqual(["長野県", "中級", "2000m以上", "日帰り不可"]);
  });

  it("日帰り可否がfalseでも条件として表示する", () => {
    expect(describeCriteria({ ...EMPTY_CRITERIA, dayTrip: false })).toEqual([
      "日帰り不可",
    ]);
  });
});

describe("toSafeHttpUrl", () => {
  it.each(["https://maps.example.com/takao", "http://example.com/a.jpg"])(
    "%s はそのまま使える",
    (value) => {
      expect(toSafeHttpUrl(value)).toBe(value);
    },
  );

  it("未登録なら使えるURLは無い", () => {
    expect(toSafeHttpUrl(null)).toBeNull();
  });

  // map_link と image_url は自由入力の列。href や src へ直接流し込むため、
  // 表示できないスキームだけでなく、実行されうるスキームもここで落とす。
  it.each([
    "javascript:alert(1)",
    "data:image/png;base64,AAAA",
    "/images/takao.jpg",
    "ftp://example.com/a.jpg",
    "",
    "  ",
  ])("%s は外部のURLとして扱わない", (value) => {
    expect(toSafeHttpUrl(value)).toBeNull();
  });
});
