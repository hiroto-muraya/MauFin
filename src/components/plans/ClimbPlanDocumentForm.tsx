"use client";

import { useActionState, useCallback } from "react";
import { Form } from "react-aria-components";
import { ClimbPlanDocumentSheet } from "@/components/plans/ClimbPlanDocumentSheet";
import { ClimbPlanFields } from "@/components/plans/ClimbPlanFields";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppTextField } from "@/components/ui/AppTextField";
import { submitClimbPlanDocument } from "@/lib/plans/documentFormAction";
import {
  type ClimbPlanDocumentFormState,
  createInitialClimbPlanDocumentFormState,
  DOCUMENT_FIELD,
} from "@/lib/plans/documentFormState";
import { CLIMB_PLAN_DOCUMENT_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanDocumentSource } from "@/lib/plans/types";

type ClimbPlanDocumentFormProps = {
  source: ClimbPlanDocumentSource;
};

/** 見出しの付いた入力のまとまり。計画の内容と登山者の情報を分けて見せる。 */
const SECTION_STYLES =
  "flex flex-col gap-5 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6";

/**
 * 仕様書8の登山計画書フォーム。
 *
 * 保存は `/api/plans/[planId]/document` が行う。作成済みかどうかで作成と更新を
 * 呼び分けるのは送信処理に任せ、ここは入力と結果の表示だけを持つ。
 *
 * PDF保存はブラウザの印刷機能で行う。印刷されるのは保存済みの計画書なので、
 * 一度も保存していないうちはボタンを押せないようにする。
 */
export function ClimbPlanDocumentForm({ source }: ClimbPlanDocumentFormProps) {
  const planId = source.plan.id;

  const action = useCallback(
    (prevState: ClimbPlanDocumentFormState, formData: FormData) =>
      submitClimbPlanDocument(planId, prevState, formData),
    [planId],
  );

  const [state, formAction, isPending] = useActionState(
    action,
    createInitialClimbPlanDocumentFormState(source),
  );

  const hasSavedDocument = state.savedDocument !== null;

  return (
    <>
      <Form
        action={formAction}
        validationErrors={state.fieldErrors}
        className="flex flex-col gap-6 print:hidden"
      >
        {state.formError ? (
          <AppAlert tone="danger">{state.formError}</AppAlert>
        ) : null}

        {state.justSaved ? (
          <AppAlert tone="success">
            {CLIMB_PLAN_DOCUMENT_MESSAGES.saved}
          </AppAlert>
        ) : null}

        <section
          className={SECTION_STYLES}
          aria-labelledby="climb-plan-document-plan-heading"
        >
          <h2
            id="climb-plan-document-plan-heading"
            className="text-lg font-bold"
          >
            計画の内容
          </h2>
          <ClimbPlanFields values={state.values} />
        </section>

        <section
          className={SECTION_STYLES}
          aria-labelledby="climb-plan-document-climber-heading"
        >
          <h2
            id="climb-plan-document-climber-heading"
            className="text-lg font-bold"
          >
            登山者の情報
          </h2>

          <AppTextField
            name={DOCUMENT_FIELD.climberName}
            label="登山者の氏名"
            isRequired
            autoComplete="name"
            defaultValue={state.values.climberName}
            placeholder="山田太郎"
          />

          <AppTextField
            name={DOCUMENT_FIELD.contactPhone}
            label="連絡先"
            type="tel"
            isRequired
            autoComplete="tel"
            defaultValue={state.values.contactPhone}
            placeholder="090-1234-5678"
            description="当日連絡がつく電話番号を入力します"
          />

          <AppTextField
            name={DOCUMENT_FIELD.emergencyContact}
            label="緊急連絡先"
            isRequired
            defaultValue={state.values.emergencyContact}
            placeholder="山田花子 090-8765-4321"
            description="下山しない場合に連絡する人の氏名と電話番号を入力します"
          />
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <AppButton
            type="submit"
            icon="plan"
            isDisabled={isPending}
            className="w-full sm:flex-1"
          >
            {isPending
              ? "保存中…"
              : hasSavedDocument
                ? "登山計画書を更新"
                : "登山計画書を保存"}
          </AppButton>

          <AppButton
            variant="secondary"
            icon="record"
            isDisabled={!hasSavedDocument || isPending}
            onPress={() => window.print()}
            className="w-full sm:flex-1"
          >
            PDF保存
          </AppButton>
        </div>

        <p className="text-xs text-content-inverse/70">
          {CLIMB_PLAN_DOCUMENT_MESSAGES.printHint}
        </p>
      </Form>

      {state.savedDocument === null ? null : (
        <ClimbPlanDocumentSheet document={state.savedDocument} />
      )}
    </>
  );
}
