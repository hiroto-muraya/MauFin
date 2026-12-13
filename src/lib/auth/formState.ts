/**
 * フォームのinput名。react-aria-componentsの `Form validationErrors` は
 * input名をキーにしてエラーを配るため、name属性とエラーキーをこの定数で揃える。
 */
export const SIGN_IN_FIELD = {
  email: "email",
  password: "password",
} as const;

export const SIGN_UP_FIELD = {
  email: "email",
  password: "password",
  passwordConfirmation: "passwordConfirmation",
  userName: "userName",
  inviteCode: "inviteCode",
} as const;

/** input名 -> エラーメッセージ。`Form` の `validationErrors` にそのまま渡す。 */
export type FieldErrors = Record<string, string>;

type FormStateBase = {
  /** フォーム全体に対するエラー（認証失敗など）。項目単位でないものはこちら。 */
  formError: string | null;
  fieldErrors: FieldErrors;
};

export type SignInFormState = FormStateBase & {
  values: { email: string };
};

export type SignUpFormState = FormStateBase & {
  values: { email: string; userName: string; inviteCode: string };
};

export const SIGN_IN_INITIAL_STATE: SignInFormState = {
  formError: null,
  fieldErrors: {},
  values: { email: "" },
};

export const SIGN_UP_INITIAL_STATE: SignUpFormState = {
  formError: null,
  fieldErrors: {},
  values: { email: "", userName: "", inviteCode: "" },
};
