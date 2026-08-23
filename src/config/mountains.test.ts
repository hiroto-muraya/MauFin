import { describe, expect, it } from "vitest";
import {
  DEFAULT_DAY_TRIP_FORM_VALUE,
  DIFFICULTIES,
  difficultyRank,
  difficultyStars,
  ELEVATION_RANGE_KEYS,
  ELEVATION_RANGES,
  isDifficulty,
  isElevationRangeKey,
  isPrefecture,
  isSortKey,
  PREFECTURES,
  SORT_OPTIONS,
  UNSPECIFIED_VALUE,
} from "@/config/mountains";

describe("PREFECTURES", () => {
  it("47都道府県が重複なく揃っている", () => {
    expect(PREFECTURES).toHaveLength(47);
    expect(new Set(PREFECTURES).size).toBe(47);
  });

  it("先頭が北海道、末尾が沖縄県のJIS順である", () => {
    expect(PREFECTURES[0]).toBe("北海道");
    expect(PREFECTURES[PREFECTURES.length - 1]).toBe("沖縄県");
  });
});

describe("ELEVATION_RANGES", () => {
  it("標高の範囲が隙間なく連続している", () => {
    expect(ELEVATION_RANGES.under1000.max).toBe(999);
    expect(ELEVATION_RANGES["1000to2000"].min).toBe(1000);
    expect(ELEVATION_RANGES["1000to2000"].max).toBe(2000);
    expect(ELEVATION_RANGES.over2000.min).toBe(2001);
  });

  it("下限と上限の境界が重ならない", () => {
    expect(ELEVATION_RANGES["1000to2000"].min).toBe(
      (ELEVATION_RANGES.under1000.max ?? 0) + 1,
    );
    expect(ELEVATION_RANGES.over2000.min).toBe(
      (ELEVATION_RANGES["1000to2000"].max ?? 0) + 1,
    );
  });

  it("ELEVATION_RANGE_KEYSが定義と一致する", () => {
    expect(ELEVATION_RANGE_KEYS).toEqual(Object.keys(ELEVATION_RANGES));
  });
});

describe("isPrefecture", () => {
  it("都道府県名を受け入れる", () => {
    expect(isPrefecture("長野県")).toBe(true);
    expect(isPrefecture("東京都")).toBe(true);
  });

  it("都道府県以外を弾く", () => {
    expect(isPrefecture("hoge")).toBe(false);
    expect(isPrefecture("")).toBe(false);
    expect(isPrefecture("長野")).toBe(false);
    expect(isPrefecture(UNSPECIFIED_VALUE)).toBe(false);
  });
});

describe("isDifficulty", () => {
  it("難易度を受け入れる", () => {
    for (const difficulty of DIFFICULTIES) {
      expect(isDifficulty(difficulty)).toBe(true);
    }
  });

  it("難易度以外を弾く", () => {
    expect(isDifficulty("初心者")).toBe(false);
    expect(isDifficulty("初級 ")).toBe(false);
    expect(isDifficulty("")).toBe(false);
  });
});

describe("isElevationRangeKey", () => {
  it("定義済みのキーを受け入れる", () => {
    expect(isElevationRangeKey("under1000")).toBe(true);
    expect(isElevationRangeKey("1000to2000")).toBe(true);
    expect(isElevationRangeKey("over2000")).toBe(true);
  });

  it("Objectのプロトタイプのプロパティ名を弾く", () => {
    // `in` 演算子で判定するとtoStringやconstructorが通ってしまう。
    expect(isElevationRangeKey("toString")).toBe(false);
    expect(isElevationRangeKey("constructor")).toBe(false);
    expect(isElevationRangeKey("__proto__")).toBe(false);
  });
});

describe("isSortKey", () => {
  it("定義済みの並び順を受け入れる", () => {
    for (const option of SORT_OPTIONS) {
      expect(isSortKey(option.value)).toBe(true);
    }
  });

  it("未知の並び順を弾く", () => {
    expect(isSortKey("hoge")).toBe(false);
    expect(isSortKey("")).toBe(false);
  });
});

describe("difficultyRank", () => {
  it("初級・中級・上級の順に大きくなる", () => {
    expect(difficultyRank("初級")).toBeLessThan(difficultyRank("中級"));
    expect(difficultyRank("中級")).toBeLessThan(difficultyRank("上級"));
  });

  it("未知の難易度はどの難易度よりも後ろに来る", () => {
    // DBのdifficultyはCHECK制約が無く想定外の値が入りうる。
    // ここで大きな値を返さないと比較結果がNaNになり並び順全体が壊れる。
    const unknown = difficultyRank("初心者");
    for (const difficulty of DIFFICULTIES) {
      expect(unknown).toBeGreaterThan(difficultyRank(difficulty));
    }
  });

  it("未知の難易度同士の差がNaNにならない", () => {
    expect(difficultyRank("初心者") - difficultyRank("エキスパート")).toBe(0);
    expect(
      Number.isNaN(difficultyRank("初心者") - difficultyRank("中級")),
    ).toBe(false);
  });
});

describe("difficultyStars", () => {
  it("難易度を★の数で表す", () => {
    expect(difficultyStars("初級")).toBe("★☆☆");
    expect(difficultyStars("中級")).toBe("★★☆");
    expect(difficultyStars("上級")).toBe("★★★");
  });

  it("未知の難易度は★を付けない", () => {
    expect(difficultyStars("初心者")).toBe("☆☆☆");
  });

  it("常に難易度の段階数と同じ文字数になる", () => {
    for (const difficulty of [...DIFFICULTIES, "初心者"]) {
      expect([...difficultyStars(difficulty)]).toHaveLength(
        DIFFICULTIES.length,
      );
    }
  });
});

describe("日帰り可否の初期値", () => {
  it("検索フォームの初期値が日帰り可である", () => {
    expect(DEFAULT_DAY_TRIP_FORM_VALUE).toBe("true");
  });
});
