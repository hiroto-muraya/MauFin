import { describe, expect, it } from "vitest";
import { DEFAULT_MYPAGE_TAB, isMyPageTab, MYPAGE_TABS } from "@/config/mypage";

describe("MYPAGE_TABS", () => {
  it("仕様書10の節の順に3つの一覧を並べる", () => {
    expect(MYPAGE_TABS.map((tab) => tab.label)).toEqual([
      "登山候補",
      "登山計画",
      "登山記録",
    ]);
  });

  it("既定の一覧は並びの中にある", () => {
    expect(isMyPageTab(DEFAULT_MYPAGE_TAB)).toBe(true);
  });
});

describe("isMyPageTab", () => {
  it("知っている一覧だけを受け付ける", () => {
    expect(isMyPageTab("records")).toBe(true);
    expect(isMyPageTab("account")).toBe(false);
    expect(isMyPageTab("")).toBe(false);
  });
});
