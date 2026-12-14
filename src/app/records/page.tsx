import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RecordRegionSelect } from "@/components/records/RecordRegionSelect";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { listMyRecordsForMap } from "@/lib/records/list";
import { countByRegion } from "@/lib/records/map";

export const metadata: Metadata = {
  title: "登山記録 | MauFin",
  description: "登った山の記録を、地方ごとの地図で見ます",
};

/** 登山記録マップの入口。地方を選ぶと、その地方の地図に記録が並ぶ。 */
export default async function RecordsPage() {
  const user = await getAuthenticatedUser();

  // 未ログインは proxy.ts で退避させているが、保護が外れても情報が漏れないようここでも確認する。
  if (user === null) {
    redirect(APP_ROUTES.login);
  }

  const result = await listMyRecordsForMap(user.id);

  return (
    <main className="min-h-dvh w-full px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">登山記録</h1>
            <p className="text-sm text-content-inverse/80">
              地方を選ぶと、その地方の地図に登った山が並びます。
            </p>
          </div>
          <AppLink href={APP_ROUTES.newRecord} variant="chip" icon="record">
            登山記録を作成
          </AppLink>
        </header>

        {result.ok ? (
          <RecordRegionSelect counts={countByRegion(result.items)} />
        ) : (
          <AppAlert tone="danger">
            登山記録を取得できませんでした。時間をおいてお試しください。
          </AppAlert>
        )}
      </div>
    </main>
  );
}
