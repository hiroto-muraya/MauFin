import type { AuthError } from "@supabase/supabase-js";
import type { AppAlertTone } from "@/components/ui/AppAlert";

/** ログイン画面に表示する通知。`/login?status=...` のクエリで受け渡す。 */
export const LOGIN_STATUS = {
  registered: "registered",
  confirmEmail: "confirm-email",
  signedOut: "signed-out",
  confirmFailed: "confirm-failed",
} as const;

type LoginStatus = (typeof LOGIN_STATUS)[keyof typeof LOGIN_STATUS];

export type LoginNotice = {
  tone: AppAlertTone;
  message: string;
};

const LOGIN_NOTICES: Record<LoginStatus, LoginNotice> = {
  [LOGIN_STATUS.registered]: {
    tone: "success",
    message: "ユーザー登録が完了しました。登録した情報でログインしてください。",
  },
  [LOGIN_STATUS.confirmEmail]: {
    tone: "success",
    message:
      "確認メールを送信しました。メール内のリンクから登録を完了したあと、ログインしてください。",
  },
  [LOGIN_STATUS.signedOut]: {
    tone: "success",
    message: "ログアウトしました。",
  },
  [LOGIN_STATUS.confirmFailed]: {
    tone: "danger",
    message:
      "確認リンクが無効か、有効期限が切れています。お手数ですが再度登録をお試しください。",
  },
};

function isLoginStatus(value: string): value is LoginStatus {
  return Object.hasOwn(LOGIN_NOTICES, value);
}

export function toLoginNotice(status: string | undefined): LoginNotice | null {
  if (status === undefined || !isLoginStatus(status)) {
    return null;
  }
  return LOGIN_NOTICES[status];
}

const GENERIC_AUTH_ERROR_MESSAGE =
  "処理に失敗しました。しばらく時間をおいて再度お試しください。";

/** Supabase Auth のエラーコードと日本語メッセージの対応。 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  email_not_confirmed:
    "メールアドレスの確認が完了していません。確認メールのリンクから登録を完了してください。",
  email_exists: "このメールアドレスは既に登録されています。",
  user_already_exists: "このメールアドレスは既に登録されています。",
  weak_password:
    "パスワードが単純すぎます。より推測されにくいパスワードを設定してください。",
  signup_disabled: "現在、新規登録を受け付けていません。",
  email_provider_disabled:
    "メールアドレスでの登録が無効化されています。管理者にお問い合わせください。",
  over_request_rate_limit:
    "リクエストが多すぎます。しばらく時間をおいて再度お試しください。",
  over_email_send_rate_limit:
    "メールの送信回数が上限に達しました。しばらく時間をおいて再度お試しください。",
  validation_failed: "入力内容に誤りがあります。",
  otp_expired:
    "確認リンクの有効期限が切れています。お手数ですが再度お試しください。",
};

/**
 * 招待コードが違うとき、Before User Created フックが返すエラーメッセージに含める目印。
 * SQL側(public.hook_require_invite_code)の message と揃える。
 */
export const INVALID_INVITE_CODE_MARKER = "invalid_invite_code";

export const INVALID_INVITE_CODE_MESSAGE = "招待コードが正しくありません";

export function isInvalidInviteCodeError(error: AuthError): boolean {
  return error.message.includes(INVALID_INVITE_CODE_MARKER);
}

export function toAuthErrorMessage(error: AuthError): string {
  if (error.code === undefined) {
    return GENERIC_AUTH_ERROR_MESSAGE;
  }
  return AUTH_ERROR_MESSAGES[error.code] ?? GENERIC_AUTH_ERROR_MESSAGE;
}

/**
 * ログイン失敗時のメッセージ。
 * 未登録なのか password 違いなのかを区別できると
 * アカウントの存在有無を推測されるため、まとめて同じ文言を返す。
 */
export function toSignInErrorMessage(error: AuthError): string {
  if (error.code === "email_not_confirmed") {
    return AUTH_ERROR_MESSAGES.email_not_confirmed;
  }
  if (error.code === "invalid_credentials" || error.status === 400) {
    return "メールアドレスまたはパスワードが正しくありません。";
  }
  return toAuthErrorMessage(error);
}
