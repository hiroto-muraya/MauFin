/**
 * 登山記録で使う選択肢と既定値。
 * 入力フォーム（クライアント）と入力値の検証の両方から参照するため、
 * `server-only` は付けない。
 */

/**
 * 天候の選択肢（仕様書9-1）。
 * 登山記録APIはこの4つ以外を受け付けないため、値はAPIと同じ文字列にする。
 */
export const WEATHER_VALUES = ["晴れ", "曇り", "雨", "雪"] as const;

export type Weather = (typeof WEATHER_VALUES)[number];

export const WEATHER_OPTIONS = WEATHER_VALUES.map((weather) => ({
  value: weather,
  label: weather,
}));

export function isWeather(value: string): value is Weather {
  return WEATHER_VALUES.some((weather) => weather === value);
}

/** 写真として受け付けるファイルの種類。ファイル選択の絞り込みに使う。 */
export const PHOTO_ACCEPTED_TYPES = ["image/*"];

/** 画像かどうかをMIMEタイプの先頭で判定する。`image/*` と同じ範囲になる。 */
export const PHOTO_MIME_PREFIX = "image/";

export function isPhotoFile(file: File): boolean {
  return file.type.startsWith(PHOTO_MIME_PREFIX);
}
