/** 失敗したときに画面へ出す文言。登録するものごとに言い回しが違うため呼び出し側が渡す。 */
export type FailureMessages = {
  unauthenticated: string;
  unavailable: string;
};

/** 応答の本文。JSONでない応答や本文の無い応答もありうるため、必ずnullを許す。 */
export async function readBody<T>(
  response: Response,
): Promise<{ error?: unknown } & Partial<T>> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

/**
 * 失敗の応答を画面に出す文言へ変換する。
 *
 * APIはサーバー側の失敗のときDBの生のエラーをそのまま返すため、
 * 5xxは内容を見ずに共通の文言へ置き換える。利用者が直せるのは入力だけなので、
 * 入力の誤り（4xx）に限りAPIの文言をそのまま見せる。
 */
export function toErrorMessage(
  status: number,
  body: { error?: unknown },
  messages: FailureMessages,
): string {
  if (status === 401) {
    return messages.unauthenticated;
  }
  if (status >= 400 && status < 500 && typeof body.error === "string") {
    return body.error;
  }
  return messages.unavailable;
}
