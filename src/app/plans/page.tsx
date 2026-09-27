import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cache } from "react";
import { ClimbPlanForm } from "@/components/plans/ClimbPlanForm";
import { ClimbPlanList } from "@/components/plans/ClimbPlanList";
import { ClimbPlanMountainSummary } from "@/components/plans/ClimbPlanMountainSummary";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES, PLAN_MOUNTAIN_PARAM } from "@/config/navigation";
import {
  readSearchParam,
  type SearchParamsInput,
} from "@/lib/mountains/criteria";
import { findMountain } from "@/lib/mountains/detail";
import { MOUNTAIN_DETAIL_MESSAGES } from "@/lib/mountains/messages";
import type { MountainDetailResult } from "@/lib/mountains/types";
import { todayPlanDate } from "@/lib/plans/date";
import { findOwnClimbPlans } from "@/lib/plans/list";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanListResult } from "@/lib/plans/types";

type ClimbPlanPageProps = {
  /** 登る山は山詳細画面からURLパラメータで引き継ぐ（仕様書7-1）。 */
  searchParams: Promise<SearchParamsInput>;
};

/** メタデータと本文で同じ山を2回問い合わせないようにする。 */
const getMountain = cache(findMountain);

/** URLで指定された山を取得する。指定が無い場合は問い合わせない。 */
async function resolveMountain(
  searchParams: Promise<SearchParamsInput>,
): Promise<MountainDetailResult | null> {
  const mountainId = readSearchParam(await searchParams, PLAN_MOUNTAIN_PARAM);

  return mountainId.length === 0 ? null : await getMountain(mountainId);
}

export async function generateMetadata({
  searchParams,
}: ClimbPlanPageProps): Promise<Metadata> {
  const result = await resolveMountain(searchParams);

  if (result === null || !result.ok) {
    return { title: "登山計画 | MauFin" };
  }

  return {
    title: `${result.mountain.name}の登山計画 | MauFin`,
    description: `${result.mountain.name}へ登る計画を登録します`,
  };
}

/** 登る山が決まっていてもいなくても変わらない外枠。 */
function ClimbPlanPageLayout({
  planList,
  children,
}: {
  planList: ClimbPlanListResult;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">登山計画</h1>
          <p className="text-sm text-content-inverse/80">
            登録した計画は、このページ下部の一覧から確認できます。
          </p>
        </header>

        {children}

        {/* 山を選んでいなくても、登録済みの計画から計画書へ進めるよう常に出す。 */}
        <ClimbPlanList result={planList} />
      </div>
    </main>
  );
}

function SearchLink() {
  return (
    <AppLink
      href={APP_ROUTES.search}
      variant="action"
      icon="search"
      className="self-start"
    >
      山を探す
    </AppLink>
  );
}

/**
 * 登山計画画面（仕様書7）。
 *
 * 登る山が決まっていなければフォームは出さない。計画は山に紐づけて登録するため、
 * 山が無いまま入力させても登録できないまま行き止まりになる。
 *
 * 山が見つからない場合に404を返さないのは、山詳細画面と違い、このURLが指しているのが
 * 「登山計画画面」であり、山はその中の1項目にすぎないため。画面は出したうえで、
 * 山を選び直す導線を示す。
 */
export default async function ClimbPlanPage({
  searchParams,
}: ClimbPlanPageProps) {
  const [result, planList] = await Promise.all([
    resolveMountain(searchParams),
    findOwnClimbPlans(),
  ]);

  // ヘッダーの「登山計画」からも直接来られる。この場合は失敗ではなく、
  // 山をまだ選んでいないだけなので、エラーとしては扱わない。
  if (result === null) {
    return (
      <ClimbPlanPageLayout planList={planList}>
        <section className="flex flex-col gap-4 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6">
          <p className="text-sm leading-relaxed text-content-inverse/85">
            {CLIMB_PLAN_MESSAGES.mountainRequired}
          </p>
          <SearchLink />
        </section>
      </ClimbPlanPageLayout>
    );
  }

  if (!result.ok) {
    return (
      <ClimbPlanPageLayout planList={planList}>
        <div className="flex flex-col gap-4">
          <AppAlert tone="danger">
            {MOUNTAIN_DETAIL_MESSAGES[result.reason]}
          </AppAlert>
          <SearchLink />
        </div>
      </ClimbPlanPageLayout>
    );
  }

  return (
    <ClimbPlanPageLayout planList={planList}>
      <ClimbPlanMountainSummary mountain={result.mountain} />

      <section
        className="border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
        aria-labelledby="climb-plan-form-heading"
      >
        <h2 id="climb-plan-form-heading" className="mb-4 text-lg font-bold">
          計画の内容
        </h2>

        {/*
          当日はサーバーで決めてクライアントへ渡す。
          描画のたびに求めると、サーバーとクライアントで日付が食い違うことがある。
        */}
        <ClimbPlanForm
          mountainId={result.mountain.id}
          today={todayPlanDate()}
        />
      </section>
    </ClimbPlanPageLayout>
  );
}
