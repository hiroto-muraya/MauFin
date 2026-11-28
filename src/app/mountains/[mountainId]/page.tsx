import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MountainDetail } from "@/components/mountains/MountainDetail";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import { isMountainCandidate } from "@/lib/candidates/status";
import {
  parseSearchCriteria,
  type SearchParamsInput,
  toSearchParams,
} from "@/lib/mountains/criteria";
import { findMountain } from "@/lib/mountains/detail";
import { formatElevation } from "@/lib/mountains/format";
import { MOUNTAIN_DETAIL_MESSAGES } from "@/lib/mountains/messages";

type MountainDetailPageProps = {
  params: Promise<{ mountainId: string }>;
  /** 一覧から引き継いだ検索条件。「検索結果に戻る」で同じ一覧へ帰すために使う。 */
  searchParams: Promise<SearchParamsInput>;
};

/** メタデータと本文で同じ山を2回問い合わせないようにする。 */
const getMountain = cache(findMountain);

export async function generateMetadata({
  params,
}: MountainDetailPageProps): Promise<Metadata> {
  const { mountainId } = await params;
  const result = await getMountain(mountainId);

  if (!result.ok) {
    return { title: "山の詳細 | MauFin" };
  }

  const { name, region, elevation_m } = result.mountain;

  return {
    title: `${name} | MauFin`,
    description: `${name}（${region}・${formatElevation(elevation_m)}）の詳細です`,
  };
}

export default async function MountainDetailPage({
  params,
  searchParams,
}: MountainDetailPageProps) {
  const { mountainId } = await params;
  const criteria = parseSearchCriteria(await searchParams);
  const result = await getMountain(mountainId);
  // 山が取れたときだけ問い合わせる。取れない山の候補状態は画面に出す場所が無い。
  const isCandidate = result.ok
    ? await isMountainCandidate(result.mountain.id)
    : false;

  const backToResultsHref = `${APP_ROUTES.searchResults}?${toSearchParams(criteria).toString()}`;

  // 存在しないID・不正なIDは404として返し、not-found.tsx に見せる。
  //
  // この画面に loading.tsx を置いてはいけない。Suspenseの外枠を先に送り出した時点で
  // ステータスが200で確定してしまい、notFound() を呼んでも404にならなくなる。
  // 山1件の取得は主キー1件の問い合わせなので、骨組みを出すほどの待ちは生じない。
  if (!result.ok && result.reason !== "unavailable") {
    notFound();
  }

  return (
    <main className="min-h-dvh w-full px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <AppLink
          href={backToResultsHref}
          variant="chip"
          icon="arrowLeft"
          className="self-start"
        >
          検索結果に戻る
        </AppLink>

        {result.ok ? (
          <MountainDetail
            mountain={result.mountain}
            isCandidate={isCandidate}
          />
        ) : (
          <AppAlert tone="danger">
            {MOUNTAIN_DETAIL_MESSAGES.unavailable}
          </AppAlert>
        )}
      </div>
    </main>
  );
}
