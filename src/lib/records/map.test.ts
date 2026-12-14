import { describe, expect, it } from "vitest";
import { PREFECTURE_SHAPES } from "@/config/japanMapData";
import { REGIONS, regionOfPrefecture } from "@/config/regions";
import {
  countByRegion,
  itemsInRegion,
  pinPositions,
  type RecordMapItem,
} from "@/lib/records/map";

function record(
  id: number,
  prefecture: string | null,
  name = "山",
): RecordMapItem {
  return {
    record_id: id,
    mountain_id: prefecture === null ? null : id,
    mountain_name: name,
    prefecture,
    climbed_date: "2026-04-18",
    weather: "晴れ",
    comment: null,
    photo_urls: [],
  };
}

describe("regionOfPrefecture", () => {
  it("県から地方を引く", () => {
    expect(regionOfPrefecture("千葉県")?.name).toBe("関東");
    expect(regionOfPrefecture("北海道")?.name).toBe("北海道");
    expect(regionOfPrefecture("沖縄県")?.name).toBe("九州・沖縄");
    expect(regionOfPrefecture("長野県")?.name).toBe("中部");
  });

  it("一覧に無い値はnullにする", () => {
    expect(regionOfPrefecture("月面")).toBeNull();
  });

  it("47都道府県がちょうど1つの地方に入る", () => {
    const shapeIds = Object.keys(PREFECTURE_SHAPES);
    expect(shapeIds).toHaveLength(47);
    for (const id of shapeIds) {
      const owners = REGIONS.filter((region) =>
        region.prefectureIds.includes(id),
      );
      expect(owners, id).toHaveLength(1);
    }
  });
});

describe("countByRegion", () => {
  it("地方ごとに数え、地方を決められない記録は別に数える", () => {
    const counts = countByRegion([
      record(1, "東京都"),
      record(2, "神奈川県"),
      record(3, "長野県"),
      record(4, null),
      record(5, "月面"),
    ]);

    expect(counts.byRegion.kanto).toBe(2);
    expect(counts.byRegion.chubu).toBe(1);
    expect(counts.byRegion.hokkaido).toBe(0);
    expect(counts.unassigned).toBe(2);
  });
});

describe("itemsInRegion", () => {
  it("その地方の記録だけを返す", () => {
    const items = [record(1, "東京都"), record(2, "長野県"), record(3, null)];

    expect(itemsInRegion(items, "kanto").map((i) => i.record_id)).toEqual([1]);
  });
});

describe("pinPositions", () => {
  it("1件なら県の代表点に置く", () => {
    const [pin] = pinPositions([record(1, "東京都")], 2);

    expect(pin).toEqual({
      record_id: 1,
      x: PREFECTURE_SHAPES.tokyo.marker[0],
      y: PREFECTURE_SHAPES.tokyo.marker[1],
    });
  });

  it("同じ県の複数の記録は、重ならないよう散らす", () => {
    const pins = pinPositions(
      [record(1, "東京都"), record(2, "東京都"), record(3, "東京都")],
      2,
    );

    const keys = new Set(
      pins.map((pin) => `${pin.x.toFixed(2)},${pin.y.toFixed(2)}`),
    );
    expect(keys.size).toBe(3);
  });

  it("県を決められない記録のピンは作らない", () => {
    expect(pinPositions([record(1, null), record(2, "月面")], 2)).toEqual([]);
  });
});
