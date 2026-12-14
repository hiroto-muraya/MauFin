import { PREFECTURE_SHAPES } from "@/config/japanMapData";
import {
  REGIONS,
  type Region,
  type RegionId,
  regionOfPrefecture,
} from "@/config/regions";

/** 登山記録マップに置く記録1件。山のregionから県と地方が決まる。 */
export type RecordMapItem = {
  record_id: number;
  mountain_id: number | null;
  mountain_name: string | null;
  /** 山のregion（都道府県の正式名称）。山が未設定の記録はnull。 */
  prefecture: string | null;
  climbed_date: string;
  weather: string;
  comment: string | null;
  photo_urls: string[];
};

export type RegionCounts = {
  byRegion: Record<RegionId, number>;
  /** 山が未設定、または地方を決められない記録。マップには置けない。 */
  unassigned: number;
};

/** 記録を置く地方。決められなければnull。 */
export function regionOfRecord(item: RecordMapItem): Region | null {
  return item.prefecture === null ? null : regionOfPrefecture(item.prefecture);
}

export function countByRegion(items: readonly RecordMapItem[]): RegionCounts {
  const byRegion = Object.fromEntries(
    REGIONS.map((region) => [region.id, 0]),
  ) as Record<RegionId, number>;
  let unassigned = 0;

  for (const item of items) {
    const region = regionOfRecord(item);
    if (region === null) {
      unassigned += 1;
    } else {
      byRegion[region.id] += 1;
    }
  }

  return { byRegion, unassigned };
}

export function itemsInRegion(
  items: readonly RecordMapItem[],
  regionId: RegionId,
): RecordMapItem[] {
  return items.filter((item) => regionOfRecord(item)?.id === regionId);
}

/** 県のidを引く。マップに置けない値はnull。 */
function prefectureShapeId(prefectureName: string | null): string | null {
  if (prefectureName === null) {
    return null;
  }
  return (
    Object.values(PREFECTURE_SHAPES).find(
      (shape) => shape.name === prefectureName,
    )?.id ?? null
  );
}

/** 地図の描画座標でのピンの位置。 */
export type PinPosition = { record_id: number; x: number; y: number };

/**
 * 記録のピンの位置を決める。
 * ピンは県の代表点に置く。同じ県に複数あるときは、重ならないよう代表点の周りに円形に散らす。
 * `spread` は散らす半径（描画座標）。地図の拡大率に合わせて呼び出し側が決める。
 */
export function pinPositions(
  items: readonly RecordMapItem[],
  spread: number,
): PinPosition[] {
  const groups = new Map<string, RecordMapItem[]>();
  for (const item of items) {
    const shapeId = prefectureShapeId(item.prefecture);
    if (shapeId === null) {
      continue;
    }
    groups.set(shapeId, [...(groups.get(shapeId) ?? []), item]);
  }

  const positions: PinPosition[] = [];
  for (const [shapeId, group] of groups) {
    const [cx, cy] = PREFECTURE_SHAPES[shapeId].marker;
    group.forEach((item, index) => {
      if (group.length === 1) {
        positions.push({ record_id: item.record_id, x: cx, y: cy });
        return;
      }
      // 真上から時計回りに並べる。
      const angle = (index / group.length) * Math.PI * 2 - Math.PI / 2;
      positions.push({
        record_id: item.record_id,
        x: cx + Math.cos(angle) * spread,
        y: cy + Math.sin(angle) * spread,
      });
    });
  }

  return positions;
}
