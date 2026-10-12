import { describe, expect, it } from "vitest";
import { isPhotoFile, isWeather, WEATHER_OPTIONS } from "@/config/records";

describe("WEATHER_OPTIONS", () => {
  // 登山記録APIが受け付ける値と1文字でもずれると、選んだ天候が400で拒まれる。
  it("仕様書9-1の4つの天候を、APIが受け付ける値で並べる", () => {
    expect(WEATHER_OPTIONS.map((option) => option.value)).toEqual([
      "晴れ",
      "曇り",
      "雨",
      "雪",
    ]);
  });
});

describe("isWeather", () => {
  it("選択肢の天候だけを受け付ける", () => {
    expect(isWeather("晴れ")).toBe(true);
    expect(isWeather("雪")).toBe(true);
    expect(isWeather("霧")).toBe(false);
    expect(isWeather("")).toBe(false);
  });
});

describe("isPhotoFile", () => {
  it("画像のMIMEタイプだけを写真として扱う", () => {
    expect(isPhotoFile(new File([""], "a.jpg", { type: "image/jpeg" }))).toBe(
      true,
    );
    expect(isPhotoFile(new File([""], "a.heic", { type: "image/heic" }))).toBe(
      true,
    );
    expect(
      isPhotoFile(new File([""], "a.pdf", { type: "application/pdf" })),
    ).toBe(false);
    expect(isPhotoFile(new File([""], "a"))).toBe(false);
  });
});
