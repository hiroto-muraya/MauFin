import { describe, expect, it } from "vitest";
import { createInitialClimbRecordFormValues } from "@/lib/records/formState";
import { CLIMB_RECORD_FIELD_MESSAGES } from "@/lib/records/messages";
import {
  validateClimbedDate,
  validateClimbRecordForm,
  validateMountainId,
  validatePhotos,
  validateWeather,
} from "@/lib/records/validation";

const TODAY = "2026-10-03";

const PHOTO = new File(["x"], "summit.jpg", { type: "image/jpeg" });

describe("validateClimbedDate", () => {
  it("当日と過去の日付は通す", () => {
    expect(validateClimbedDate(TODAY, TODAY)).toBeNull();
    expect(validateClimbedDate("2020-01-01", TODAY)).toBeNull();
  });

  it("未入力は必須の誤りにする", () => {
    expect(validateClimbedDate("", TODAY)).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.climbedDateRequired,
    );
  });

  it("日付の形でなければ誤りにする", () => {
    expect(validateClimbedDate("2026/10/03", TODAY)).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.climbedDateInvalid,
    );
  });

  // 登山記録は登った後に残すもの（仕様書9）。
  it("未来の日付は誤りにする", () => {
    expect(validateClimbedDate("2026-10-04", TODAY)).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.climbedDateFuture,
    );
  });
});

describe("validateWeather", () => {
  it("選択肢の天候なら通す", () => {
    expect(validateWeather("曇り")).toBeNull();
  });

  it("未選択や選択肢以外は誤りにする", () => {
    expect(validateWeather("")).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.weatherRequired,
    );
    expect(validateWeather("霧")).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.weatherRequired,
    );
  });
});

describe("validatePhotos", () => {
  it("画像が1枚以上あれば通す", () => {
    expect(validatePhotos([PHOTO])).toBeNull();
    expect(validatePhotos([PHOTO, PHOTO])).toBeNull();
  });

  it("1枚も無ければ必須の誤りにする（仕様書9-1）", () => {
    expect(validatePhotos([])).toBe(CLIMB_RECORD_FIELD_MESSAGES.photosRequired);
  });

  it("画像以外が混ざっていれば誤りにする", () => {
    const pdf = new File(["x"], "plan.pdf", { type: "application/pdf" });

    expect(validatePhotos([PHOTO, pdf])).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.photosInvalidType,
    );
  });
});

describe("validatePhotos の上限", () => {
  const MB = 1024 * 1024;
  const photoOf = (bytes: number) =>
    new File([new Uint8Array(bytes)], "p.jpg", { type: "image/jpeg" });

  it("3枚までは通し、4枚目からは誤りにする", () => {
    expect(validatePhotos([PHOTO, PHOTO, PHOTO])).toBeNull();
    expect(validatePhotos([PHOTO, PHOTO, PHOTO, PHOTO])).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.photosTooMany,
    );
  });

  it("合計がちょうど4MBなら通し、超えたら誤りにする", () => {
    expect(validatePhotos([photoOf(2 * MB), photoOf(2 * MB)])).toBeNull();
    expect(validatePhotos([photoOf(2 * MB), photoOf(2 * MB + 1)])).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.photosTooLarge,
    );
  });

  it("1枚でも4MBを超えていれば誤りにする", () => {
    expect(validatePhotos([photoOf(5 * MB)])).toBe(
      CLIMB_RECORD_FIELD_MESSAGES.photosTooLarge,
    );
  });
});

describe("validateMountainId", () => {
  it("山のidなら通す", () => {
    expect(validateMountainId("12")).toBeNull();
  });

  it("未選択や数字でない値は誤りにする", () => {
    for (const value of ["", "abc", "1.5", "-1"]) {
      expect(validateMountainId(value)).toBe(
        CLIMB_RECORD_FIELD_MESSAGES.mountainRequired,
      );
    }
  });
});

describe("validateClimbRecordForm", () => {
  it("誤りの無い入力なら空を返す", () => {
    const values = {
      ...createInitialClimbRecordFormValues(TODAY),
      mountainId: "12",
      weather: "晴れ",
    };

    expect(validateClimbRecordForm(values, [PHOTO], TODAY)).toEqual({});
  });

  it("誤りをinput名をキーにして返す", () => {
    const values = { ...createInitialClimbRecordFormValues(""), weather: "" };

    expect(validateClimbRecordForm(values, [], TODAY)).toEqual({
      mountain_id: CLIMB_RECORD_FIELD_MESSAGES.mountainRequired,
      climbed_date: CLIMB_RECORD_FIELD_MESSAGES.climbedDateRequired,
      weather: CLIMB_RECORD_FIELD_MESSAGES.weatherRequired,
      photos: CLIMB_RECORD_FIELD_MESSAGES.photosRequired,
    });
  });
});
