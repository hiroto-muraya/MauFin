import { API_ROUTES } from "@/config/navigation";
import { readBody, toErrorMessage } from "@/lib/http/apiResponse";
import { RECORD_FIELD } from "@/lib/records/formState";
import { CLIMB_RECORD_MESSAGES } from "@/lib/records/messages";
import type {
  ClimbRecord,
  ClimbRecordCreateResult,
  ClimbRecordRequest,
} from "@/lib/records/types";

/**
 * APIへ送るFormDataを組み立てる。
 * 未入力の任意項目は送らない。APIは空文字も未入力として扱うが、送らない方が意図が明確になる。
 */
export function toClimbRecordFormData(body: ClimbRecordRequest): FormData {
  const formData = new FormData();

  if (body.mountain_name !== null) {
    formData.set(RECORD_FIELD.mountainName, body.mountain_name);
  }
  formData.set(RECORD_FIELD.climbedDate, body.climbed_date);
  formData.set(RECORD_FIELD.weather, body.weather);
  if (body.comment !== null) {
    formData.set(RECORD_FIELD.comment, body.comment);
  }
  for (const photo of body.photos) {
    formData.append(RECORD_FIELD.photos, photo, photo.name);
  }

  return formData;
}

/**
 * 登山記録を登録する。
 * 写真のアップロードと登録そのものは `/api/records` が持つため、ここは呼び出しと
 * 応答の解釈だけを行う。
 */
export async function createClimbRecord(
  body: ClimbRecordRequest,
): Promise<ClimbRecordCreateResult> {
  let response: Response;

  try {
    // Content-Typeは付けない。multipartの境界文字列をブラウザに付けさせるため。
    response = await fetch(API_ROUTES.records, {
      method: "POST",
      body: toClimbRecordFormData(body),
    });
  } catch (error) {
    // 通信自体が失敗した場合。原因は利用者に見せず、ブラウザのログにだけ残す。
    console.error("登山記録の登録に失敗しました", error);
    return { ok: false, message: CLIMB_RECORD_MESSAGES.unavailable };
  }

  const payload = await readBody<ClimbRecord>(response);

  if (!response.ok) {
    return {
      ok: false,
      message: toErrorMessage(response.status, payload, CLIMB_RECORD_MESSAGES),
    };
  }

  return { ok: true, record: payload as ClimbRecord };
}
