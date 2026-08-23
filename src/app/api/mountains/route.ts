import { NextResponse } from "next/server";
import {
  parseSearchCriteria,
  toSearchParamsInput,
} from "@/lib/mountains/criteria";
import { searchMountains } from "@/lib/mountains/search";

/**
 * 山検索API。
 * 検索処理は検索画面（Server Component）と共有するため `searchMountains` に集約している。
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const criteria = parseSearchCriteria(toSearchParamsInput(searchParams));
  const result = await searchMountains(criteria);

  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 500 });
  }

  return NextResponse.json({
    mountains: result.mountains,
    count: result.mountains.length,
  });
}
