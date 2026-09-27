"use client";

import { useState } from "react";
import { AppRadioGroup } from "@/components/ui/AppRadioGroup";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";
import { AppTextField } from "@/components/ui/AppTextField";
import {
  ACCOMMODATION_OPTIONS,
  ACCOMMODATION_STAY_VALUE,
  PLAN_TIMES,
  TIME_UNSPECIFIED_VALUE,
} from "@/config/plans";
import { type ClimbPlanFormValues, PLAN_FIELD } from "@/lib/plans/formState";

/** 時刻の選択肢。任意項目なので、選ばない状態を先頭に置く。 */
const TIME_OPTIONS: AppSelectOption[] = [
  { value: TIME_UNSPECIFIED_VALUE, label: "指定なし" },
  ...PLAN_TIMES.map((time) => ({ value: time, label: time })),
];

type ClimbPlanFieldsProps = {
  values: ClimbPlanFormValues;
  /**
   * 選べる登山日時の下限。登山計画画面では過去日を選ばせないために当日を渡す。
   * 登録済みの計画から作る計画書では、日付が過ぎていることもあるため渡さない。
   */
  minPlannedDate?: string;
};

/**
 * 仕様書7-1の計画の内容の入力欄。
 * 登山計画画面と、その内容を引き継いで編集する登山計画書画面（仕様書8-1）で共有する。
 */
export function ClimbPlanFields({
  values,
  minPlannedDate,
}: ClimbPlanFieldsProps) {
  // 宿泊場所は宿泊するときだけ入力させるため、選択をReact側で持つ。
  const [accommodation, setAccommodation] = useState(values.accommodation);
  const staysOvernight = accommodation === ACCOMMODATION_STAY_VALUE;

  return (
    <>
      <AppTextField
        name={PLAN_FIELD.plannedDate}
        label="登山日時"
        type="date"
        isRequired
        defaultValue={values.plannedDate}
        min={minPlannedDate}
      />

      <AppTextField
        name={PLAN_FIELD.routeText}
        label="登山ルート"
        defaultValue={values.routeText}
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
          defaultValue={values.accommodationPlace}
          placeholder="山小屋・テント場・宿の名前"
        />
      ) : null}

      <AppTextField
        name={PLAN_FIELD.members}
        label="メンバー"
        defaultValue={values.members}
        placeholder="山田太郎、佐藤花子"
        description="同行者を入力します。単独の場合は空のままで構いません"
      />

      <AppSelect
        name={PLAN_FIELD.summitTime}
        label="登頂予定時刻"
        icon="clock"
        options={TIME_OPTIONS}
        defaultSelectedKey={values.summitTime}
      />

      <AppSelect
        name={PLAN_FIELD.descentTime}
        label="下山予定時刻"
        icon="clock"
        options={TIME_OPTIONS}
        defaultSelectedKey={values.descentTime}
      />

      <AppTextField
        name={PLAN_FIELD.gearText}
        label="持ち物（ギア等）"
        multiline
        rows={4}
        defaultValue={values.gearText}
        placeholder="レインウェア、ヘッドランプ、行動食…"
      />
    </>
  );
}
