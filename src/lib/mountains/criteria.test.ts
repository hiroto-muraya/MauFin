import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, UNSPECIFIED_VALUE } from "@/config/mountains";
import {
  parseSearchCriteria,
  SEARCH_FIELD,
  type SearchParamsInput,
  toFormValues,
  toSearchParams,
  toSearchParamsInput,
  toSearchParamsWithSort,
} from "@/lib/mountains/criteria";
import type { SearchCriteria } from "@/lib/mountains/types";

const EMPTY_CRITERIA: SearchCriteria = {
  region: null,
  difficulty: null,
  elevation: null,
  dayTrip: null,
  sort: DEFAULT_SORT,
};

describe("parseSearchCriteria", () => {
  it("パラメータが無ければすべて未指定になる", () => {
    expect(parseSearchCriteria({})).toEqual(EMPTY_CRITERIA);
  });

  it("有効な値をそのまま採用する", () => {
    const input: SearchParamsInput = {
      region: "長野県",
      difficulty: "中級",
      elevation: "over2000",
      day_trip: "false",
      sort: "elevation",
    };

    expect(parseSearchCriteria(input)).toEqual({
      region: "長野県",
      difficulty: "中級",
      elevation: "over2000",
      dayTrip: false,
      sort: "elevation",
    });
  });

  it("未知の値はすべて未指定に落とす", () => {
    // 項目ごとに「0件」と「全件」が割れないよう、挙動を揃えている。
    const input: SearchParamsInput = {
      region: "存在しない県",
      difficulty: "初心者",
      elevation: "hoge",
      day_trip: "maybe",
      sort: "hoge",
    };

    expect(parseSearchCriteria(input)).toEqual(EMPTY_CRITERIA);
  });

  it("空文字は未指定として扱う", () => {
    const input: SearchParamsInput = {
      region: "",
      difficulty: "",
      elevation: "",
      day_trip: "",
      sort: "",
    };

    expect(parseSearchCriteria(input)).toEqual(EMPTY_CRITERIA);
  });

  it("「指定なし」を表す値は未指定になる", () => {
    const input: SearchParamsInput = {
      region: UNSPECIFIED_VALUE,
      day_trip: UNSPECIFIED_VALUE,
    };

    const criteria = parseSearchCriteria(input);
    expect(criteria.region).toBeNull();
    expect(criteria.dayTrip).toBeNull();
  });

  it("日帰り可否はtrueとfalseを区別する", () => {
    expect(parseSearchCriteria({ day_trip: "true" }).dayTrip).toBe(true);
    expect(parseSearchCriteria({ day_trip: "false" }).dayTrip).toBe(false);
  });

  it("同じキーが複数渡されたら先頭を採用する", () => {
    const input: SearchParamsInput = { region: ["長野県", "東京都"] };
    expect(parseSearchCriteria(input).region).toBe("長野県");
  });

  it("空配列は未指定として扱う", () => {
    expect(parseSearchCriteria({ region: [] }).region).toBeNull();
  });

  it("undefinedを渡しても落ちない", () => {
    expect(parseSearchCriteria({ region: undefined })).toEqual(EMPTY_CRITERIA);
  });
});

describe("toSearchParamsInput", () => {
  it("URLSearchParamsを受け取れる形に変換する", () => {
    const params = new URLSearchParams("region=長野県&sort=elevation");
    const criteria = parseSearchCriteria(toSearchParamsInput(params));

    expect(criteria.region).toBe("長野県");
    expect(criteria.sort).toBe("elevation");
  });
});

describe("toSearchParams", () => {
  it("未指定の項目はURLに出さない", () => {
    const params = toSearchParams(EMPTY_CRITERIA);

    expect(params.has(SEARCH_FIELD.region)).toBe(false);
    expect(params.has(SEARCH_FIELD.difficulty)).toBe(false);
    expect(params.has(SEARCH_FIELD.elevation)).toBe(false);
  });

  it("日帰り可否は未指定でも必ず出す", () => {
    // 検索フォームの初期値が「日帰り可」のため、URLから落とすと
    // 検索画面へ戻ったときに「指定なし」が初期値へ巻き戻ってしまう。
    const params = toSearchParams(EMPTY_CRITERIA);
    expect(params.get(SEARCH_FIELD.dayTrip)).toBe(UNSPECIFIED_VALUE);
  });

  it("並び順は必ず出す", () => {
    expect(toSearchParams(EMPTY_CRITERIA).get(SEARCH_FIELD.sort)).toBe(
      DEFAULT_SORT,
    );
  });

  it("指定済みの項目を出力する", () => {
    const params = toSearchParams({
      region: "長野県",
      difficulty: "上級",
      elevation: "over2000",
      dayTrip: true,
      sort: "difficulty",
    });

    expect(params.get(SEARCH_FIELD.region)).toBe("長野県");
    expect(params.get(SEARCH_FIELD.difficulty)).toBe("上級");
    expect(params.get(SEARCH_FIELD.elevation)).toBe("over2000");
    expect(params.get(SEARCH_FIELD.dayTrip)).toBe("true");
    expect(params.get(SEARCH_FIELD.sort)).toBe("difficulty");
  });

  it("日帰り不可をfalseとして出力する", () => {
    const params = toSearchParams({ ...EMPTY_CRITERIA, dayTrip: false });
    expect(params.get(SEARCH_FIELD.dayTrip)).toBe("false");
  });
});

describe("toSearchParamsWithSort", () => {
  it("並び順だけ差し替えて他の条件を保つ", () => {
    const criteria: SearchCriteria = {
      region: "長野県",
      difficulty: "中級",
      elevation: null,
      dayTrip: true,
      sort: "name",
    };

    const params = toSearchParamsWithSort(criteria, "elevation");

    expect(params.get(SEARCH_FIELD.sort)).toBe("elevation");
    expect(params.get(SEARCH_FIELD.region)).toBe("長野県");
    expect(params.get(SEARCH_FIELD.difficulty)).toBe("中級");
    expect(params.get(SEARCH_FIELD.dayTrip)).toBe("true");
  });

  it("元の条件を書き換えない", () => {
    const criteria: SearchCriteria = { ...EMPTY_CRITERIA, sort: "name" };
    toSearchParamsWithSort(criteria, "difficulty");
    expect(criteria.sort).toBe("name");
  });
});

describe("toFormValues", () => {
  it("検索画面を直接開いたときは日帰り可を初期選択にする", () => {
    const values = toFormValues({});

    expect(values.region).toBe(UNSPECIFIED_VALUE);
    expect(values.difficulty).toBe(UNSPECIFIED_VALUE);
    expect(values.elevation).toBe(UNSPECIFIED_VALUE);
    expect(values.dayTrip).toBe("true");
    expect(values.sort).toBe(DEFAULT_SORT);
  });

  it("URLで「指定なし」が選ばれていれば初期値に巻き戻さない", () => {
    // 一覧画面から条件を引き継いで戻ったときに、
    // 明示的に選んだ「指定なし」が日帰り可へ戻ってしまわないこと。
    const values = toFormValues({ day_trip: UNSPECIFIED_VALUE });
    expect(values.dayTrip).toBe(UNSPECIFIED_VALUE);
  });

  it("URLの条件を復元する", () => {
    const values = toFormValues({
      region: "富山県",
      difficulty: "上級",
      elevation: "over2000",
      day_trip: "false",
      sort: "difficulty",
    });

    expect(values).toEqual({
      region: "富山県",
      difficulty: "上級",
      elevation: "over2000",
      dayTrip: "false",
      sort: "difficulty",
    });
  });

  it("不正な値は「指定なし」に落とす", () => {
    const values = toFormValues({ region: "存在しない県", difficulty: "hoge" });
    expect(values.region).toBe(UNSPECIFIED_VALUE);
    expect(values.difficulty).toBe(UNSPECIFIED_VALUE);
  });
});

describe("URLとの往復", () => {
  const CASES: SearchCriteria[] = [
    EMPTY_CRITERIA,
    { ...EMPTY_CRITERIA, dayTrip: true },
    { ...EMPTY_CRITERIA, dayTrip: false },
    {
      region: "長野県",
      difficulty: "中級",
      elevation: "1000to2000",
      dayTrip: true,
      sort: "elevation",
    },
    {
      region: "沖縄県",
      difficulty: "初級",
      elevation: "under1000",
      dayTrip: null,
      sort: "difficulty",
    },
  ];

  for (const criteria of CASES) {
    it(`条件をURLへ出して読み直しても変わらない: ${JSON.stringify(criteria)}`, () => {
      const restored = parseSearchCriteria(
        toSearchParamsInput(toSearchParams(criteria)),
      );
      expect(restored).toEqual(criteria);
    });

    it(`一覧からフォームへ戻しても選択状態が変わらない: ${JSON.stringify(criteria)}`, () => {
      const formValues = toFormValues(
        toSearchParamsInput(toSearchParams(criteria)),
      );
      const expectedDayTrip =
        criteria.dayTrip === null
          ? UNSPECIFIED_VALUE
          : String(criteria.dayTrip);

      expect(formValues.dayTrip).toBe(expectedDayTrip);
      expect(formValues.region).toBe(criteria.region ?? UNSPECIFIED_VALUE);
      expect(formValues.sort).toBe(criteria.sort);
    });
  }
});
