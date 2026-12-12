import Form from "next/form";
import { AppButton } from "@/components/ui/AppButton";
import { AppRadioGroup } from "@/components/ui/AppRadioGroup";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";
import {
  DAY_TRIP_OPTIONS,
  DIFFICULTIES,
  ELEVATION_RANGE_KEYS,
  ELEVATION_RANGES,
  PREFECTURES,
  UNSPECIFIED_VALUE,
} from "@/config/mountains";
import { APP_ROUTES } from "@/config/navigation";
import { SEARCH_FIELD, type SearchFormValues } from "@/lib/mountains/criteria";

const UNSPECIFIED_OPTION: AppSelectOption = {
  value: UNSPECIFIED_VALUE,
  label: "指定なし",
};

const REGION_OPTIONS: AppSelectOption[] = [
  UNSPECIFIED_OPTION,
  ...PREFECTURES.map((prefecture) => ({
    value: prefecture,
    label: prefecture,
  })),
];

const DIFFICULTY_OPTIONS: AppSelectOption[] = [
  UNSPECIFIED_OPTION,
  ...DIFFICULTIES.map((difficulty) => ({
    value: difficulty,
    label: difficulty,
  })),
];

const ELEVATION_OPTIONS: AppSelectOption[] = [
  UNSPECIFIED_OPTION,
  ...ELEVATION_RANGE_KEYS.map((key) => ({
    value: key,
    label: ELEVATION_RANGES[key].label,
  })),
];

type MountainSearchFormProps = {
  values: SearchFormValues;
};

export function MountainSearchForm({ values }: MountainSearchFormProps) {
  return (
    // GETで遷移するため、検索条件はそのままURLに残り共有・再訪できる。
    <Form action={APP_ROUTES.searchResults} className="flex flex-col gap-5">
      <AppSelect
        name={SEARCH_FIELD.region}
        label="地域"
        icon="region"
        options={REGION_OPTIONS}
        defaultSelectedKey={values.region}
      />

      <AppSelect
        name={SEARCH_FIELD.difficulty}
        label="難易度"
        icon="star"
        options={DIFFICULTY_OPTIONS}
        defaultSelectedKey={values.difficulty}
      />

      <AppSelect
        name={SEARCH_FIELD.elevation}
        label="標高"
        icon="height"
        options={ELEVATION_OPTIONS}
        defaultSelectedKey={values.elevation}
      />

      <AppRadioGroup
        name={SEARCH_FIELD.dayTrip}
        label="日帰り可否"
        icon="dayTrip"
        options={DAY_TRIP_OPTIONS}
        defaultValue={values.dayTrip}
      />

      {/* 一覧画面で選んだ並び順を、条件を変えて再検索しても維持する。 */}
      <input type="hidden" name={SEARCH_FIELD.sort} value={values.sort} />

      <AppButton type="submit" icon="search" className="mt-1 w-full">
        検索
      </AppButton>
    </Form>
  );
}
