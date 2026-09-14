"use client";

import { useActionState, useCallback, useState } from "react";
import { Form } from "react-aria-components";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppRadioGroup } from "@/components/ui/AppRadioGroup";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";
import { AppTextField } from "@/components/ui/AppTextField";
import {
  ACCOMMODATION_OPTIONS,
  ACCOMMODATION_STAY_VALUE,
  PLAN_TIMES,
  TIME_UNSPECIFIED_VALUE,
} from "@/config/plans";
import { submitClimbPlan } from "@/lib/plans/formAction";
import {
  type ClimbPlanFormState,
  createInitialClimbPlanFormState,
  PLAN_FIELD,
} from "@/lib/plans/formState";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";

/** 時刻の選択肢。任意項目なので、選ばない状態を先頭に置く。 */
const TIME_OPTIONS: AppSelectOption[] = [
  { value: TIME_UNSPECIFIED_VALUE, label: "指定なし" },
  ...PLAN_TIMES.map((time) => ({ value: time, label: time })),
];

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
 * 仕様書7-2の「登山計画書を生成」は、遷移先の登山計画書画面が未実装のため置いていない。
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

  // 宿泊場所は宿泊するときだけ入力させるため、選択をReact側で持つ。
  const [accommodation, setAccommodation] = useState(
    state.values.accommodation,
  );
  const staysOvernight = accommodation === ACCOMMODATION_STAY_VALUE;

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
        <AppAlert tone="success">{CLIMB_PLAN_MESSAGES.created}</AppAlert>
      )}

      <AppTextField
        name={PLAN_FIELD.plannedDate}
        label="登山日時"
        type="date"
        isRequired
        defaultValue={state.values.plannedDate}
        // 過去日を選べないようにする（仕様書7-1）。送信時にも同じ規則で確かめる。
        min={today}
      />

      <AppTextField
        name={PLAN_FIELD.routeText}
        label="登山ルート"
        defaultValue={state.values.routeText}
        placeholder="未定"
        description="未入力の場合は「未定」として登録します"
      />

      <AppRadioGroup
        name={PLAN_FIELD.accommodationFlag}
        label="宿泊"
        icon="dayTrip"
        options={ACCOMMODATION_OPTIONS}
        value={accommodation}
        onChange={setAccommodation}
      />

      {staysOvernight ? (
        <AppTextField
          name={PLAN_FIELD.accommodationPlace}
          label="宿泊場所"
          isRequired
          defaultValue={state.values.accommodationPlace}
          placeholder="山小屋・テント場・宿の名前"
        />
      ) : null}

      <AppTextField
        name={PLAN_FIELD.members}
        label="メンバー"
        defaultValue={state.values.members}
        placeholder="山田太郎、佐藤花子"
        description="同行者を入力します。単独の場合は空のままで構いません"
      />

      <AppSelect
        name={PLAN_FIELD.summitTime}
        label="登頂予定時刻"
        icon="clock"
        options={TIME_OPTIONS}
        defaultSelectedKey={state.values.summitTime}
      />

      <AppSelect
        name={PLAN_FIELD.descentTime}
        label="下山予定時刻"
        icon="clock"
        options={TIME_OPTIONS}
        defaultSelectedKey={state.values.descentTime}
      />

      <AppTextField
        name={PLAN_FIELD.gearText}
        label="持ち物（ギア等）"
        multiline
        rows={4}
        defaultValue={state.values.gearText}
        placeholder="レインウェア、ヘッドランプ、行動食…"
      />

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
