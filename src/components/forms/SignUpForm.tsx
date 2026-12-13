"use client";

import { useActionState } from "react";
import { Form } from "react-aria-components";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppTextField } from "@/components/ui/AppTextField";
import { signUpAction } from "@/lib/auth/actions";
import { SIGN_UP_FIELD, SIGN_UP_INITIAL_STATE } from "@/lib/auth/formState";
import {
  INVITE_CODE_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USER_NAME_MAX_LENGTH,
} from "@/lib/auth/validation";

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    SIGN_UP_INITIAL_STATE,
  );

  return (
    <Form
      action={formAction}
      validationErrors={state.fieldErrors}
      className="flex flex-col gap-5"
    >
      {state.formError ? (
        <AppAlert tone="danger">{state.formError}</AppAlert>
      ) : null}

      <AppTextField
        name={SIGN_UP_FIELD.email}
        label="ログインID（メールアドレス）"
        type="email"
        isRequired
        defaultValue={state.values.email}
        autoComplete="email"
        placeholder="you@example.com"
      />

      <AppTextField
        name={SIGN_UP_FIELD.userName}
        label="ユーザID"
        isRequired
        defaultValue={state.values.userName}
        autoComplete="nickname"
        maxLength={USER_NAME_MAX_LENGTH}
        description={`アプリ内で表示される名前です（${USER_NAME_MAX_LENGTH}文字以内）`}
      />

      <AppTextField
        name={SIGN_UP_FIELD.password}
        label="パスワード"
        type="password"
        isRequired
        autoComplete="new-password"
        description={`${PASSWORD_MIN_LENGTH}文字以上で入力してください`}
      />

      <AppTextField
        name={SIGN_UP_FIELD.passwordConfirmation}
        label="パスワード（確認）"
        type="password"
        isRequired
        autoComplete="new-password"
      />

      <AppTextField
        name={SIGN_UP_FIELD.inviteCode}
        label="招待コード"
        isRequired
        defaultValue={state.values.inviteCode}
        autoComplete="off"
        maxLength={INVITE_CODE_MAX_LENGTH}
        description="招待を受けた方のみ登録できます"
      />

      <AppButton
        type="submit"
        icon="userAdd"
        isDisabled={isPending}
        className="mt-1 w-full"
      >
        {isPending ? "登録中…" : "ユーザー登録"}
      </AppButton>
    </Form>
  );
}
