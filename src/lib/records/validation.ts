import {
  isPhotoFile,
  isWeather,
  PHOTO_MAX_COUNT,
  PHOTO_MAX_TOTAL_BYTES,
  totalPhotoBytes,
} from "@/config/records";
import { PLAN_DATE_PATTERN } from "@/lib/plans/date";
import type {
  ClimbRecordFormValues,
  FieldErrors,
} from "@/lib/records/formState";
import { RECORD_FIELD } from "@/lib/records/formState";
import { CLIMB_RECORD_FIELD_MESSAGES } from "@/lib/records/messages";

/**
 * 登山日を検証する。
 *
 * 登山記録は登った後に残すものなので、未来の日付は受け付けない（仕様書9）。
 * 日付は `YYYY-MM-DD` に揃っているため、Dateへ戻さず文字列のまま比較する。
 */
export function validateClimbedDate(
  climbedDate: string,
  today: string,
): string | null {
  if (climbedDate.length === 0) {
    return CLIMB_RECORD_FIELD_MESSAGES.climbedDateRequired;
  }
  if (!PLAN_DATE_PATTERN.test(climbedDate)) {
    return CLIMB_RECORD_FIELD_MESSAGES.climbedDateInvalid;
  }
  if (climbedDate > today) {
    return CLIMB_RECORD_FIELD_MESSAGES.climbedDateFuture;
  }
  return null;
}

/** 登った山を検証する。県で絞った一覧から選ぶため、未選択だけを弾く。 */
export function validateMountainId(mountainId: string): string | null {
  return /^\d+$/.test(mountainId)
    ? null
    : CLIMB_RECORD_FIELD_MESSAGES.mountainRequired;
}

/** 天候を検証する。APIは4つの選択肢以外を拒むため、画面側でも同じ範囲に絞る。 */
export function validateWeather(weather: string): string | null {
  return isWeather(weather)
    ? null
    : CLIMB_RECORD_FIELD_MESSAGES.weatherRequired;
}

/**
 * 写真を検証する。仕様書9-1の通り1枚以上が必須。上限は枚数と合計サイズ（`config/records.ts`）。
 * ファイル選択は画像に絞っているが、OSのダイアログで種類を切り替えると他のファイルも
 * 選べてしまうため、種類も確かめる。
 */
export function validatePhotos(photos: readonly File[]): string | null {
  if (photos.length === 0) {
    return CLIMB_RECORD_FIELD_MESSAGES.photosRequired;
  }
  if (!photos.every(isPhotoFile)) {
    return CLIMB_RECORD_FIELD_MESSAGES.photosInvalidType;
  }
  // 枚数と合計サイズの上限はAPIと同じ値。サーバーの上限を超えるとNetlify側で弾かれ、
  // 原因が伝わらないため、送る前に画面で知らせる。
  if (photos.length > PHOTO_MAX_COUNT) {
    return CLIMB_RECORD_FIELD_MESSAGES.photosTooMany;
  }
  if (totalPhotoBytes(photos) > PHOTO_MAX_TOTAL_BYTES) {
    return CLIMB_RECORD_FIELD_MESSAGES.photosTooLarge;
  }
  return null;
}

/** フォーム全体を検証する。キーは入力名なので、そのまま `validationErrors` へ渡せる。 */
export function validateClimbRecordForm(
  values: ClimbRecordFormValues,
  photos: readonly File[],
  today: string,
): FieldErrors {
  const fieldErrors: FieldErrors = {};

  const mountainError = validateMountainId(values.mountainId);
  if (mountainError !== null) {
    fieldErrors[RECORD_FIELD.mountainId] = mountainError;
  }

  const climbedDateError = validateClimbedDate(values.climbedDate, today);
  if (climbedDateError !== null) {
    fieldErrors[RECORD_FIELD.climbedDate] = climbedDateError;
  }

  const weatherError = validateWeather(values.weather);
  if (weatherError !== null) {
    fieldErrors[RECORD_FIELD.weather] = weatherError;
  }

  const photosError = validatePhotos(photos);
  if (photosError !== null) {
    fieldErrors[RECORD_FIELD.photos] = photosError;
  }

  return fieldErrors;
}
