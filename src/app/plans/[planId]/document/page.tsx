import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cache } from "react";
import { ClimbPlanDocumentForm } from "@/components/plans/ClimbPlanDocumentForm";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import { findClimbPlanDocumentSource } from "@/lib/plans/document";
import { CLIMB_PLAN_DOCUMENT_SOURCE_MESSAGES } from "@/lib/plans/messages";

type ClimbPlanDocumentPageProps = {
  params: Promise<{ planId: string }>;
};

/** メタデータと本文で同じ計画を2回問い合わせないようにする。 */
const getSource = cache(findClimbPlanDocumentSource);

export async function generateMetadata({
  params,
}: ClimbPlanDocumentPageProps): Promise<Metadata> {
  const result = await getSource((await params).planId);
  const mountainName = result.ok ? result.source.plan.mountains?.name : null;

  if (mountainName === null || mountainName === undefined) {
    return { title: "登山計画書 | MauFin" };
  }

  return {
    title: `${mountainName}の登山計画書 | MauFin`,
    description: `${mountainName}へ登る計画の登山計画書を作成します`,
  };
}

/** 計画が取れても取れなくても変わらない外枠。印刷するときは計画書だけを残す。 */
function ClimbPlanDocumentPageLayout({
  mountainName,
  children,
}: {
  mountainName: string | null;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 print:max-w-none">
        <header className="flex flex-col gap-1 print:hidden">
          <h1 className="text-2xl font-bold">登山計画書</h1>
          <p className="text-sm text-content-inverse/80">
            {mountainName === null
              ? "登山計画の内容に、緊急時の連絡先を加えて計画書にします。"
              : `${mountainName}の登山計画に、緊急時の連絡先を加えて計画書にします。`}
          </p>
        </header>

        {children}
      </div>
    </main>
  );
}

/**
 * 登山計画書画面（仕様書8）。
 *
 * 登録済みの計画から開く。計画書が作成済みならその内容を、未作成なら計画の内容を
 * 引き継いでフォームに出す。計画が見つからない場合に404を返さないのは、
 * 登山計画画面と揃え、画面は出したうえで計画を作り直す導線を示すため。
 */
export default async function ClimbPlanDocumentPage({
  params,
}: ClimbPlanDocumentPageProps) {
  const result = await getSource((await params).planId);

  if (!result.ok) {
    return (
      <ClimbPlanDocumentPageLayout mountainName={null}>
        <div className="flex flex-col gap-4">
          <AppAlert tone="danger">
            {CLIMB_PLAN_DOCUMENT_SOURCE_MESSAGES[result.reason]}
          </AppAlert>
          <AppLink
            href={APP_ROUTES.search}
            variant="action"
            icon="search"
            className="self-start"
          >
            山を探す
          </AppLink>
        </div>
      </ClimbPlanDocumentPageLayout>
    );
  }

  return (
    <ClimbPlanDocumentPageLayout
      mountainName={result.source.plan.mountains?.name ?? null}
    >
      <ClimbPlanDocumentForm source={result.source} />
    </ClimbPlanDocumentPageLayout>
  );
}
