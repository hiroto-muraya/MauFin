import { PREFECTURES } from "@/config/mountains";

/**
 * 登山記録の山の選択肢。必要な列だけを持つ。
 * regionはmountainsの列そのままで、都道府県の正式名称が入る。
 */
export type MountainOption = {
  id: number;
  name: string;
  region: string;
};

function prefectureRank(region: string): number {
  const index = PREFECTURES.indexOf(region as (typeof PREFECTURES)[number]);
  // 一覧に無い値は末尾へ寄せる。DBに想定外の値があっても選択肢から消さない。
  return index === -1 ? PREFECTURES.length : index;
}

/** 山が1件以上ある県を、都道府県の並び順で返す。山の無い県は選ばせても空になるため出さない。 */
export function listPrefectures(
  mountains: readonly MountainOption[],
): string[] {
  const regions = [...new Set(mountains.map((mountain) => mountain.region))];
  return regions.sort(
    (a, b) => prefectureRank(a) - prefectureRank(b) || a.localeCompare(b, "ja"),
  );
}

/** 県に属する山を名前順で返す。 */
export function mountainsInPrefecture(
  mountains: readonly MountainOption[],
  prefecture: string,
): MountainOption[] {
  return mountains
    .filter((mountain) => mountain.region === prefecture)
    .sort((a, b) => a.name.localeCompare(b.name, "ja"));
}
