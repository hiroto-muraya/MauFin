import { NextResponse } from "next/server";
import { findMountain } from "@/lib/mountains/detail";
import { MOUNTAIN_DETAIL_MESSAGES } from "@/lib/mountains/messages";
import type { MountainDetailFailure } from "@/lib/mountains/types";

/** 失敗の理由に対応するHTTPステータス。 */
const FAILURE_STATUS: Record<MountainDetailFailure, number> = {
  invalidId: 400,
  notFound: 404,
  unavailable: 500,
};

/**
 * 山詳細API。
 * 取得処理は詳細画面（Server Component）と共有するため `findMountain` に集約している。
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ mountainId: string }> },
) {
  const { mountainId } = await params;
  const result = await findMountain(mountainId);

  if (!result.ok) {
    return NextResponse.json(
      { error: MOUNTAIN_DETAIL_MESSAGES[result.reason] },
      { status: FAILURE_STATUS[result.reason] },
    );
  }

  return NextResponse.json(result.mountain);
}
