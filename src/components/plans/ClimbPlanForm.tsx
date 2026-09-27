"use client";

import { useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect } from "react";
import { Form } from "react-aria-components";
import { ClimbPlanFields } from "@/components/plans/ClimbPlanFields";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppLink } from "@/components/ui/AppLink";
import { planDocumentPath } from "@/config/navigation";
import { submitClimbPlan } from "@/lib/plans/formAction";
import {
  type ClimbPlanFormState,
  createInitialClimbPlanFormState,
} from "@/lib/plans/formState";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";

type ClimbPlanFormProps = {
  /** 登る山。詳細画面からURLで引き継いだもの。 */
  mountainId: number;
  /**
   * 登山日時の初期値と、選べる日付の下限に使う当日。
   * サーバー側で決めた値を受け取り、描画がサーバーとクライアントで食い違わないようにする。
   */
  today: string;
};

/**
 * 仕様書7-1の登山計画フォーム。
 *
 * 登録は `/api/mountains/[mountainId]/plans` が行う。同じ検証をここでも行うのは、
 * APIの応答がフォーム全体のエラーにしかならず、どの項目を直せばよいか示せないため。
 *
 * 仕様書7-2の「登山計画書を生成」は、登録できた計画にだけ出す。計画書は登録済みの
 * 計画に紐づけて作るため、登録前の入力内容からは作れない。
 */
export function ClimbPlanForm({ mountainId, today }: ClimbPlanFormProps) {
  const action = useCallback(
    (prevState: ClimbPlanFormState, formData: FormData) =>
      submitClimbPlan(mountainId, prevState, formData),
    [mountainId],
  );

  const [state, formAction, isPending] = useActionState(
    action,
    createInitialClimbPlanFormState(today),
  );

  const router = useRouter();
  const createdPlanId = state.createdPlan?.id ?? null;

  // 登録はAPI経由でServer Componentを通らないため、同じ画面の計画一覧を読み直させる。
  // 入力中の値はクライアント側の状態なので、読み直しても失われない。
  useEffect(() => {
    if (createdPlanId !== null) {
      router.refresh();
    }
  }, [createdPlanId, router]);

  return (
    <Form
      action={formAction}
      validationErrors={state.fieldErrors}
      className="flex flex-col gap-5"
    >
      {state.formError ? (
        <AppAlert tone="danger">{state.formError}</AppAlert>
      ) : null}

      {state.createdPlan === null ? null : (
        <div className="flex flex-col gap-3">
          <AppAlert tone="success">{CLIMB_PLAN_MESSAGES.created}</AppAlert>
          <AppLink
            href={planDocumentPath(state.createdPlan.id)}
            variant="action"
            icon="record"
            className="self-start"
          >
            登山計画書を作成
          </AppLink>
        </div>
      )}

      {/* 過去日を選べないようにする（仕様書7-1）。送信時にも同じ規則で確かめる。 */}
      <ClimbPlanFields values={state.values} minPlannedDate={today} />

      <AppButton
        type="submit"
        icon="plan"
        isDisabled={isPending}
        className="mt-1 w-full"
      >
        {isPending ? "登録中…" : "登山計画を登録"}
      </AppButton>
    </Form>
  );
}
