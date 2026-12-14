import { describe, expect, it } from "vitest";
import {
  listPrefectures,
  type MountainOption,
  mountainsInPrefecture,
} from "@/lib/mountains/options";

const mountain = (
  id: number,
  name: string,
  region: string,
): MountainOption => ({
  id,
  name,
  region,
});

describe("listPrefectures", () => {
  it("山のある県だけを、都道府県の並び順で返す", () => {
    expect(
      listPrefectures([
        mountain(1, "高尾山", "東京都"),
        mountain(2, "丹沢山", "神奈川県"),
        mountain(3, "羊蹄山", "北海道"),
        mountain(4, "大山", "神奈川県"),
      ]),
    ).toEqual(["北海道", "東京都", "神奈川県"]);
  });
});

describe("mountainsInPrefecture", () => {
  it("指定した県の山だけを名前順で返す", () => {
    const result = mountainsInPrefecture(
      [
        mountain(1, "高尾山", "東京都"),
        mountain(2, "丹沢山", "神奈川県"),
        mountain(3, "大山", "神奈川県"),
      ],
      "神奈川県",
    );

    expect(result.map((m) => m.id).sort()).toEqual([2, 3]);
  });

  it("山の無い県は空にする", () => {
    expect(
      mountainsInPrefecture([mountain(1, "高尾山", "東京都")], "千葉県"),
    ).toEqual([]);
  });
});
