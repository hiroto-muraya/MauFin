import type { RecordMapItem } from "@/lib/records/map";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type RecordMapListResult =
  | { ok: true; items: RecordMapItem[] }
  | { ok: false };

type Row = {
  id: number;
  mountain_id: number | null;
  mountain_name: string | null;
  climbed_date: string;
  weather: string;
  comment: string | null;
  // 参照が1対1のため単体で返るが、型の推論では配列になることもある。
  mountains: { region: string } | { region: string }[] | null;
  climb_record_photos: { id: number; image_url: string }[] | null;
};

function regionOf(mountains: Row["mountains"]): string | null {
  if (mountains === null) {
    return null;
  }
  return Array.isArray(mountains)
    ? (mountains[0]?.region ?? null)
    : mountains.region;
}

/**
 * 自分の登山記録を、マップに置くのに必要な項目つきで取得する。
 * 登山記録マップの画面（Server Component）から呼ぶ。
 */
export async function listMyRecordsForMap(
  userId: string,
): Promise<RecordMapListResult> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("climb_records")
    .select(
      "id, mountain_id, mountain_name, climbed_date, weather, comment, mountains(region), climb_record_photos(id, image_url)",
    )
    .eq("user_id", userId)
    .order("climbed_date", { ascending: false })
    .returns<Row[]>();

  if (error !== null) {
    // 画面には一般的な文言しか出さないため、原因はサーバーログにだけ残す。
    console.error("登山記録の取得に失敗しました", error);
    return { ok: false };
  }

  const items = (data ?? []).map((row) => ({
    record_id: row.id,
    mountain_id: row.mountain_id,
    mountain_name: row.mountain_name,
    prefecture: regionOf(row.mountains),
    climbed_date: row.climbed_date,
    weather: row.weather,
    comment: row.comment,
    photo_urls: [...(row.climb_record_photos ?? [])]
      .sort((a, b) => a.id - b.id)
      .map((photo) => photo.image_url),
  }));

  return { ok: true, items };
}
