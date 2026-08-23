import type { Mountain } from "@/lib/mountains/types";

/**
 * テスト用の山データ。
 * 既定値は実データ（高尾山）に合わせてあり、必要な列だけ上書きして使う。
 */
export function createMountain(overrides: Partial<Mountain> = {}): Mountain {
  return {
    id: 1,
    name: "高尾山",
    region: "東京都",
    elevation_m: 599,
    difficulty: "初級",
    standard_time_min: 120,
    access_text: "電車(京王線高尾山口駅から徒歩すぐ)",
    image_url: "https://example.com/images/takao.jpg",
    map_link: "https://maps.google.com/?q=高尾山",
    description: "都心からアクセス抜群のミシュラン三ツ星山。",
    route_text: "1号路(表参道コース)",
    day_trip_flag: true,
    ...overrides,
  };
}

/** 並び替えの検証に使う、難易度と標高がばらけた3件。 */
export const SORTABLE_MOUNTAINS: Mountain[] = [
  createMountain({
    id: 8,
    name: "槍ヶ岳",
    region: "長野県",
    elevation_m: 3180,
    difficulty: "上級",
    standard_time_min: 900,
    day_trip_flag: false,
  }),
  createMountain({
    id: 1,
    name: "高尾山",
    region: "東京都",
    elevation_m: 599,
    difficulty: "初級",
    standard_time_min: 120,
    day_trip_flag: true,
  }),
  createMountain({
    id: 4,
    name: "丹沢山",
    region: "神奈川県",
    elevation_m: 1567,
    difficulty: "中級",
    standard_time_min: 420,
    day_trip_flag: true,
  }),
];
