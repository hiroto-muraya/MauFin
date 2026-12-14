"use client";

import {
  type FormEvent,
  startTransition,
  useActionState,
  useCallback,
  useMemo,
  useState,
} from "react";
import { Form } from "react-aria-components";
import {
  ClimbRecordPhotoField,
  type SelectedPhoto,
} from "@/components/records/ClimbRecordPhotoField";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppLink } from "@/components/ui/AppLink";
import { AppRadioGroup } from "@/components/ui/AppRadioGroup";
import { AppSelect } from "@/components/ui/AppSelect";
import { AppTextField } from "@/components/ui/AppTextField";
import { myPageTabPath } from "@/config/navigation";
import { WEATHER_OPTIONS } from "@/config/records";
import {
  listPrefectures,
  type MountainOption,
  mountainsInPrefecture,
} from "@/lib/mountains/options";
import { submitClimbRecord } from "@/lib/records/formAction";
import {
  type ClimbRecordFormState,
  createInitialClimbRecordFormState,
  RECORD_FIELD,
} from "@/lib/records/formState";
import { CLIMB_RECORD_MESSAGES } from "@/lib/records/messages";

type ClimbRecordFormProps = {
  /**
   * 登山日の初期値と、選べる日付の上限に使う当日。
   * サーバー側で決めた値を受け取り、描画がサーバーとクライアントで食い違わないようにする。
   */
  today: string;
  /** 登った山の選択肢。mountainsの全件で、サーバー側で取得して渡す。 */
  mountains: readonly MountainOption[];
};

/**
 * 仕様書9-1の登山記録フォーム。
 *
 * 登録は `/api/records` が行う。同じ検証をここでも行うのは、APIの応答がフォーム全体の
 * エラーにしかならず、どの項目を直せばよいか示せないため。
 *
 * `action` ではなく `onSubmit` から送信する。`action` に渡すとReactが送信のたびに
 * フォームをリセットし、登録に失敗したときに入力が消えてしまう。登録できたときだけ、
 * 入力欄を作り直して空に戻す。
 */
export function ClimbRecordForm({ today, mountains }: ClimbRecordFormProps) {
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);

  const action = useCallback(
    async (prevState: ClimbRecordFormState, formData: FormData) => {
      const nextState = await submitClimbRecord(
        photos.map((photo) => photo.file),
        prevState,
        formData,
      );
      if (nextState.createdRecord !== null) {
        setPhotos([]);
      }
      return nextState;
    },
    [photos],
  );

  const [state, formAction, isPending] = useActionState(
    action,
    createInitialClimbRecordFormState(today),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  // 写真を選び直したら、送信時の「写真がない」という指摘はもう当てはまらない。
  const photosError =
    photos.length === 0 ? state.fieldErrors[RECORD_FIELD.photos] : undefined;

  return (
    <Form
      onSubmit={handleSubmit}
      validationErrors={state.fieldErrors}
      className="flex flex-col gap-5"
    >
      {state.formError ? (
        <AppAlert tone="danger">{state.formError}</AppAlert>
      ) : null}

      {state.createdRecord === null ? null : (
        <div className="flex flex-col gap-3">
          <AppAlert tone="success">{CLIMB_RECORD_MESSAGES.created}</AppAlert>
          <AppLink
            href={myPageTabPath("records")}
            variant="chip"
            icon="person"
            className="self-start"
          >
            登山記録一覧を見る
          </AppLink>
        </div>
      )}

      {/* 登録できるたびに作り直し、入力欄を初期値へ戻す。 */}
      <div
        key={state.createdRecord?.id ?? "draft"}
        className="flex flex-col gap-5"
      >
        <MountainField
          mountains={mountains}
          defaultMountainId={state.values.mountainId}
        />

        {/* 登山記録は登った後に残すため、未来の日付は選ばせない。送信時にも同じ規則で確かめる。 */}
        <AppTextField
          name={RECORD_FIELD.climbedDate}
          label="登山日"
          type="date"
          isRequired
          defaultValue={state.values.climbedDate}
          max={today}
        />

        <AppRadioGroup
          name={RECORD_FIELD.weather}
          label="天候"
          isRequired
          options={WEATHER_OPTIONS}
          defaultValue={state.values.weather || null}
        />

        <ClimbRecordPhotoField
          photos={photos}
          onChange={setPhotos}
          errorMessage={photosError}
          isDisabled={isPending}
        />

        <AppTextField
          name={RECORD_FIELD.comment}
          label="コメント"
          multiline
          rows={4}
          defaultValue={state.values.comment}
          placeholder="山頂からの眺め、コースの様子…"
        />
      </div>

      <AppButton
        type="submit"
        icon="record"
        isDisabled={isPending}
        className="mt-1 w-full"
      >
        {isPending ? "登録中…" : "登山記録を登録"}
      </AppButton>
    </Form>
  );
}

type MountainFieldProps = {
  mountains: readonly MountainOption[];
  defaultMountainId: string;
};

/**
 * 登った山の選択。先に県を選ぶと、その県の山だけが山のプルダウンに出る。
 * 県は絞り込みのための入力で、APIには送らない。県と地方は、選んだ山から決まる。
 */
function MountainField({ mountains, defaultMountainId }: MountainFieldProps) {
  const prefectures = useMemo(() => listPrefectures(mountains), [mountains]);
  const [mountainId, setMountainId] = useState<string>(defaultMountainId);
  const [prefecture, setPrefecture] = useState<string>(
    () =>
      mountains.find((mountain) => String(mountain.id) === defaultMountainId)
        ?.region ?? "",
  );
  const mountainsInSelected = useMemo(
    () =>
      prefecture === "" ? [] : mountainsInPrefecture(mountains, prefecture),
    [mountains, prefecture],
  );

  return (
    <div className="flex flex-col gap-5">
      <AppSelect
        name={RECORD_FIELD.prefecture}
        label="都道府県"
        placeholder="都道府県を選んでください"
        options={prefectures.map((value) => ({ value, label: value }))}
        selectedKey={prefecture === "" ? null : prefecture}
        onSelectionChange={(key) => {
          setPrefecture(key === null ? "" : String(key));
          // 県を変えたら、前の県の山を選んだままにしない。
          setMountainId("");
        }}
      />
      <AppSelect
        name={RECORD_FIELD.mountainId}
        label="登った山"
        isRequired
        isDisabled={prefecture === ""}
        placeholder={
          prefecture === "" ? "先に県を選んでください" : "山を選んでください"
        }
        options={mountainsInSelected.map((mountain) => ({
          value: String(mountain.id),
          label: mountain.name,
        }))}
        selectedKey={mountainId === "" ? null : mountainId}
        onSelectionChange={(key) =>
          setMountainId(key === null ? "" : String(key))
        }
      />
    </div>
  );
}
