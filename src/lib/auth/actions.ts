"use server";

import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/config/navigation";
import {
  type FieldErrors,
  SIGN_IN_FIELD,
  SIGN_UP_FIELD,
  type SignInFormState,
  type SignUpFormState,
} from "@/lib/auth/formState";
import {
  INVALID_INVITE_CODE_MESSAGE,
  isInvalidInviteCodeError,
  LOGIN_STATUS,
  toAuthErrorMessage,
  toSignInErrorMessage,
} from "@/lib/auth/messages";
import {
  validateEmail,
  validateInviteCode,
  validatePassword,
  validatePasswordConfirmation,
  validateUserName,
} from "@/lib/auth/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function loginUrlWithStatus(status: string): string {
  return `${APP_ROUTES.login}?status=${status}`;
}

export async function signInAction(
  _prevState: SignInFormState,
  formData: FormData,
): Promise<SignInFormState> {
  const email = readField(formData, SIGN_IN_FIELD.email).trim();
  const password = readField(formData, SIGN_IN_FIELD.password);
  const values = { email };

  const fieldErrors: FieldErrors = {};
  const emailError = validateEmail(email);
  if (emailError !== null) {
    fieldErrors[SIGN_IN_FIELD.email] = emailError;
  }
  if (password.length === 0) {
    fieldErrors[SIGN_IN_FIELD.password] = "パスワードを入力してください";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { formError: null, fieldErrors, values };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error !== null) {
    return {
      formError: toSignInErrorMessage(error),
      fieldErrors: {},
      values,
    };
  }

  redirect(APP_ROUTES.home);
}

export async function signUpAction(
  _prevState: SignUpFormState,
  formData: FormData,
): Promise<SignUpFormState> {
  const email = readField(formData, SIGN_UP_FIELD.email).trim();
  const password = readField(formData, SIGN_UP_FIELD.password);
  const passwordConfirmation = readField(
    formData,
    SIGN_UP_FIELD.passwordConfirmation,
  );
  const userName = readField(formData, SIGN_UP_FIELD.userName).trim();
  const inviteCode = readField(formData, SIGN_UP_FIELD.inviteCode).trim();
  const values = { email, userName, inviteCode };

  const fieldErrors: FieldErrors = {};
  const emailError = validateEmail(email);
  if (emailError !== null) {
    fieldErrors[SIGN_UP_FIELD.email] = emailError;
  }
  const passwordError = validatePassword(password);
  if (passwordError !== null) {
    fieldErrors[SIGN_UP_FIELD.password] = passwordError;
  }
  const passwordConfirmationError = validatePasswordConfirmation(
    password,
    passwordConfirmation,
  );
  if (passwordConfirmationError !== null) {
    fieldErrors[SIGN_UP_FIELD.passwordConfirmation] = passwordConfirmationError;
  }
  const userNameError = validateUserName(userName);
  if (userNameError !== null) {
    fieldErrors[SIGN_UP_FIELD.userName] = userNameError;
  }
  const inviteCodeError = validateInviteCode(inviteCode);
  if (inviteCodeError !== null) {
    fieldErrors[SIGN_UP_FIELD.inviteCode] = inviteCodeError;
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { formError: null, fieldErrors, values };
  }

  const supabase = await createSupabaseServerClient();
  // user_name は profiles テーブルへ連携される（NOT NULL 制約あり）。
  // invite_code はSupabaseの Before User Created フックが検査する(違えば登録されない)。
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { user_name: userName, invite_code: inviteCode } },
  });

  if (error !== null) {
    if (isInvalidInviteCodeError(error)) {
      return {
        formError: null,
        fieldErrors: {
          [SIGN_UP_FIELD.inviteCode]: INVALID_INVITE_CODE_MESSAGE,
        },
        values,
      };
    }
    return { formError: toAuthErrorMessage(error), fieldErrors: {}, values };
  }

  // メール確認が有効なプロジェクトではセッションが発行されない。
  const needsEmailConfirmation = data.session === null;

  if (!needsEmailConfirmation) {
    // 仕様上、登録直後はログイン画面へ戻して改めてログインさせるため、
    // 自動発行されたセッションは破棄する。
    await supabase.auth.signOut();
  }

  redirect(
    loginUrlWithStatus(
      needsEmailConfirmation
        ? LOGIN_STATUS.confirmEmail
        : LOGIN_STATUS.registered,
    ),
  );
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect(loginUrlWithStatus(LOGIN_STATUS.signedOut));
}
