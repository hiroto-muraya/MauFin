import { PREFECTURE_SHAPES } from "@/config/japanMapData";

/**
 * 登山記録マップの地方。
 * 山のregion（都道府県の正式名称）から、記録をどの地方の地図に置くかを決める。
 */
export const REGION_IDS = [
  "hokkaido",
  "tohoku",
  "kanto",
  "chubu",
  "kinki",
  "chugoku",
  "shikoku",
  "kyushu",
] as const;

export type RegionId = (typeof REGION_IDS)[number];

export type Region = {
  id: RegionId;
  name: string;
  /** 地方に含む都道府県。`japanMapData` のidで持つ。 */
  prefectureIds: readonly string[];
  /** 地方の地図の表示範囲 [x, y, 幅, 高さ]。離島で広がらないよう、本土に合わせて決めてある。 */
  viewBox: readonly [number, number, number, number];
};

export const REGIONS: readonly Region[] = [
  {
    id: "hokkaido",
    name: "北海道",
    prefectureIds: ["hokkaido"],
    viewBox: [306, -4, 135, 120],
  },
  {
    id: "tohoku",
    name: "東北",
    prefectureIds: [
      "aomori",
      "iwate",
      "miyagi",
      "akita",
      "yamagata",
      "fukushima",
    ],
    viewBox: [302, 104, 65, 128],
  },
  {
    id: "kanto",
    name: "関東",
    prefectureIds: [
      "ibaraki",
      "tochigi",
      "gunma",
      "saitama",
      "chiba",
      "tokyo",
      "kanagawa",
    ],
    viewBox: [282.5, 217, 65, 59],
  },
  {
    id: "chubu",
    name: "中部",
    prefectureIds: [
      "niigata",
      "toyama",
      "ishikawa",
      "fukui",
      "yamanashi",
      "nagano",
      "gifu",
      "shizuoka",
      "aichi",
    ],
    viewBox: [228, 181, 97, 105],
  },
  {
    id: "kinki",
    name: "近畿",
    prefectureIds: [
      "mie",
      "shiga",
      "kyoto",
      "osaka",
      "hyogo",
      "nara",
      "wakayama",
    ],
    viewBox: [205, 249, 61, 64],
  },
  {
    id: "chugoku",
    name: "中国",
    prefectureIds: ["tottori", "shimane", "okayama", "hiroshima", "yamaguchi"],
    viewBox: [137, 206, 81, 97],
  },
  {
    id: "shikoku",
    name: "四国",
    prefectureIds: ["tokushima", "kagawa", "ehime", "kochi"],
    viewBox: [161, 282, 62, 48],
  },
  {
    id: "kyushu",
    name: "九州・沖縄",
    prefectureIds: [
      "fukuoka",
      "saga",
      "nagasaki",
      "kumamoto",
      "oita",
      "miyazaki",
      "kagoshima",
      "okinawa",
    ],
    // 沖縄県は左下の枠に寄せて描くため、その枠まで含める。
    viewBox: [-2, 276, 172, 120],
  },
];

/** 日本地図全体の表示範囲。沖縄県の枠を左下に含む。 */
export const JAPAN_VIEW_BOX = [-4, 0, 446, 396] as const;

export function findRegion(id: string): Region | null {
  return REGIONS.find((region) => region.id === id) ?? null;
}

/** 都道府県の正式名称（山のregion）から地方を引く。一覧に無い値はnull。 */
export function regionOfPrefecture(prefectureName: string): Region | null {
  const shape = Object.values(PREFECTURE_SHAPES).find(
    (candidate) => candidate.name === prefectureName,
  );
  if (shape === undefined) {
    return null;
  }
  return (
    REGIONS.find((region) => region.prefectureIds.includes(shape.id)) ?? null
  );
}
