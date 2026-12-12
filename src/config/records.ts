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

/**
 * 写真として受け付けるファイルの種類。ファイル選択の絞り込みに使う。
 * HEIC/HEIFは環境によってMIMEタイプが付かずファイル選択に出ないことがあるため、拡張子でも指定する。
 */
export const PHOTO_ACCEPTED_TYPES = ["image/*", ".heic", ".heif"];

/** 画像かどうかをMIMEタイプの先頭で判定する。`image/*` と同じ範囲になる。 */
export const PHOTO_MIME_PREFIX = "image/";

export function isPhotoFile(file: File): boolean {
  return file.type.startsWith(PHOTO_MIME_PREFIX);
}

/** HEIC/HEIFかどうかをファイル名で判定する。MIMEタイプが空で渡される環境の補助。 */
export function hasHeicExtension(file: File): boolean {
  return /\.(heic|heif)$/i.test(file.name);
}

/** 写真の選択で受け付けるファイルか。画像、またはHEIC/HEIFの拡張子を持つもの。 */
export function isSelectablePhoto(file: File): boolean {
  return isPhotoFile(file) || hasHeicExtension(file);
}

/**
 * 登山記録APIが受け付ける写真の条件。画面側の確認と、APIの最終的な確認の両方で使う。
 *
 * 上限はNetlify Functions(AWS Lambda)のリクエスト本文の上限(6MB)から決めている。
 * 超えるとAPIのコードに届く前に500/502で弾かれ、原因が利用者に伝わらない。
 * 本文はファイル以外の項目やmultipartの区切りも含み、base64で約3割増える場合もあるため、
 * 写真の合計は4MBに抑える。
 *
 * 拡張子はファイル名ではなくMIMEタイプから決める。SVGはスクリプトを含められるため受け付けない。
 */
export const PHOTO_MAX_COUNT = 3;

/** 1回の登録で送る写真の合計サイズの上限(バイト)。 */
export const PHOTO_MAX_TOTAL_BYTES = 4 * 1024 * 1024;

/** 1枚あたりの目安(バイト)。3枚そろえても合計の上限に収まるよう、合計を枚数で割った値にする。 */
export const PHOTO_TARGET_BYTES = Math.floor(
  PHOTO_MAX_TOTAL_BYTES / PHOTO_MAX_COUNT,
);

/** 送る前に縮小する長辺の上限(ピクセル)。 */
export const PHOTO_MAX_EDGE = 2048;

export function totalPhotoBytes(photos: readonly { size: number }[]): number {
  return photos.reduce((sum, photo) => sum + photo.size, 0);
}

/** 受け付けるMIMEタイプと、保存時の拡張子。スマートフォンのHEIC/HEIFも受け付ける。 */
export const PHOTO_EXTENSIONS: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
};

export function photoExtension(mimeType: string): string | null {
  return Object.hasOwn(PHOTO_EXTENSIONS, mimeType)
    ? PHOTO_EXTENSIONS[mimeType]
    : null;
}
