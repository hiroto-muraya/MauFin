/**
 * パスワード強度ルールは設計上まだ未確定（docs/spec/maufin_spec_1.md 12章）のため、
 * 暫定値としてSupabaseの既定より厳しい8文字以上を採用する。確定後はここを変更する。
 */
export const PASSWORD_MIN_LENGTH = 8;
export const USER_NAME_MAX_LENGTH = 30;
export const EMAIL_MAX_LENGTH = 254;
export const INVITE_CODE_MAX_LENGTH = 64;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (email.length === 0) {
    return "メールアドレスを入力してください";
  }
  if (email.length > EMAIL_MAX_LENGTH) {
    return `メールアドレスは${EMAIL_MAX_LENGTH}文字以内で入力してください`;
  }
  if (!EMAIL_PATTERN.test(email)) {
    return "メールアドレスの形式が正しくありません";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length === 0) {
    return "パスワードを入力してください";
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `パスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください`;
  }
  return null;
}

export function validatePasswordConfirmation(
  password: string,
  passwordConfirmation: string,
): string | null {
  if (passwordConfirmation.length === 0) {
    return "確認用パスワードを入力してください";
  }
  if (password !== passwordConfirmation) {
    return "パスワードが一致しません";
  }
  return null;
}

/**
 * ユーザIDは profiles.user_name に連携される。
 * バックエンド側で NOT NULL 制約があるため、未入力のまま登録すると登録処理が失敗する。
 */
export function validateUserName(userName: string): string | null {
  if (userName.length === 0) {
    return "ユーザIDを入力してください";
  }
  if (userName.length > USER_NAME_MAX_LENGTH) {
    return `ユーザIDは${USER_NAME_MAX_LENGTH}文字以内で入力してください`;
  }
  return null;
}

/**
 * 招待コードの形式チェック。正しいコードかどうかはSupabaseの
 * Before User Created フック(public.hook_require_invite_code)が判定する。
 */
export function validateInviteCode(inviteCode: string): string | null {
  if (inviteCode.length === 0) {
    return "招待コードを入力してください";
  }
  if (inviteCode.length > INVITE_CODE_MAX_LENGTH) {
    return `招待コードは${INVITE_CODE_MAX_LENGTH}文字以内で入力してください`;
  }
  return null;
}
