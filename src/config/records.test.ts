import { describe, expect, it } from "vitest";
import {
  hasHeicExtension,
  isPhotoFile,
  isSelectablePhoto,
  isWeather,
  PHOTO_MAX_COUNT,
  PHOTO_MAX_TOTAL_BYTES,
  PHOTO_TARGET_BYTES,
  WEATHER_OPTIONS,
} from "@/config/records";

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

describe("isSelectablePhoto", () => {
  it("画像のMIMEタイプか、HEIC/HEIFの拡張子があれば選べる", () => {
    const file = (name: string, type: string) => new File([""], name, { type });

    expect(isSelectablePhoto(file("a.jpg", "image/jpeg"))).toBe(true);
    // 環境によってはHEICのMIMEタイプが空で渡される
    expect(isSelectablePhoto(file("yama.heic", ""))).toBe(true);
    expect(isSelectablePhoto(file("IMG_1.HEIF", ""))).toBe(true);
    expect(isSelectablePhoto(file("memo.pdf", "application/pdf"))).toBe(false);
    expect(isSelectablePhoto(file("noext", ""))).toBe(false);
  });

  it("拡張子の判定は大文字小文字を区別せず、末尾だけを見る", () => {
    const file = (name: string) => new File([""], name);

    expect(hasHeicExtension(file("a.HEIC"))).toBe(true);
    expect(hasHeicExtension(file("a.heic.txt"))).toBe(false);
  });
});

describe("写真の上限", () => {
  it("1枚の目安は、枚数分そろえても合計の上限に収まる", () => {
    expect(PHOTO_TARGET_BYTES * PHOTO_MAX_COUNT).toBeLessThanOrEqual(
      PHOTO_MAX_TOTAL_BYTES,
    );
  });
});
