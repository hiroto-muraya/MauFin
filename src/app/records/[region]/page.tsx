import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { RegionRecordMap } from "@/components/records/RegionRecordMap";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import { findRegion, REGIONS } from "@/config/regions";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { listMyRecordsForMap } from "@/lib/records/list";
import { itemsInRegion } from "@/lib/records/map";

type RegionPageProps = {
  params: Promise<{ region: string }>;
};

export async function generateMetadata({
  params,
}: RegionPageProps): Promise<Metadata> {
  const region = findRegion((await params).region);
  return { title: `${region?.name ?? "登山記録"}の登山記録 | MauFin` };
}

/** 地方ごとの登山記録マップ。 */
export default async function RegionRecordsPage({ params }: RegionPageProps) {
  const region = findRegion((await params).region);

  if (region === null) {
    notFound();
  }

  const user = await getAuthenticatedUser();
  if (user === null) {
    redirect(APP_ROUTES.login);
  }

  const result = await listMyRecordsForMap(user.id);

  return (
    <main className="min-h-dvh w-full px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <nav aria-label="パンくず" className="text-sm">
          <AppLink href={APP_ROUTES.records} variant="navigation">
            登山記録（地方選択）
          </AppLink>
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-2xl font-bold">{region.name}の登山記録</h1>
          <AppLink href={APP_ROUTES.newRecord} variant="chip" icon="record">
            登山記録を作成
          </AppLink>
        </header>

        <ul className="flex flex-wrap gap-2" aria-label="地方">
          {REGIONS.map((candidate) => (
            <li key={candidate.id}>
              <AppLink
                href={`${APP_ROUTES.records}/${candidate.id}`}
                variant={candidate.id === region.id ? "chipCurrent" : "chip"}
                aria-current={candidate.id === region.id ? "page" : undefined}
              >
                {candidate.name}
              </AppLink>
            </li>
          ))}
        </ul>

        {result.ok ? (
          <RegionRecordMap
            // 地方を切り替えたら、選択中の記録を持ち越さない。
            key={region.id}
            region={region}
            records={itemsInRegion(result.items, region.id)}
          />
        ) : (
          <AppAlert tone="danger">
            登山記録を取得できませんでした。時間をおいてお試しください。
          </AppAlert>
        )}
      </div>
    </main>
  );
}
