"use client";

import { useActionState } from "react";
import { Form } from "react-aria-components";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppTextField } from "@/components/ui/AppTextField";
import { signInAction } from "@/lib/auth/actions";
import { SIGN_IN_FIELD, SIGN_IN_INITIAL_STATE } from "@/lib/auth/formState";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    SIGN_IN_INITIAL_STATE,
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
        name={SIGN_IN_FIELD.email}
        label="ログインID（メールアドレス）"
        type="email"
        isRequired
        defaultValue={state.values.email}
        autoComplete="email"
        placeholder="you@example.com"
      />

      <AppTextField
        name={SIGN_IN_FIELD.password}
        label="パスワード"
        type="password"
        isRequired
        autoComplete="current-password"
      />

      <AppButton
        type="submit"
        icon="login"
        isDisabled={isPending}
        className="mt-1 w-full"
      >
        {isPending ? "ログイン中…" : "ログイン"}
      </AppButton>
    </Form>
  );
}
