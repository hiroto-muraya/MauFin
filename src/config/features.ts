/**
 * 新規登録の導線(ログイン画面のリンクと /signup)を表示するか。
 *
 * 環境変数 SIGNUP_ENABLED が文字列 "true" のときだけ表示する。未設定・それ以外は非表示。
 * これは画面の出し分けだけで、登録そのものの可否はSupabase側の
 * 「Allow new users to sign up」で制御する。再開するときは両方を有効にする。
 */
export function isSignUpEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.SIGNUP_ENABLED === "true";
}
