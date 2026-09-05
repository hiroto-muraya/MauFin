import type { Metadata } from "next";
import { MountainSearchForm } from "@/components/forms/MountainSearchForm";
import { type SearchParamsInput, toFormValues } from "@/lib/mountains/criteria";

export const metadata: Metadata = {
  title: "山を探す | MauFin",
  description: "地域・難易度・標高・日帰り可否から登山する山を検索します",
};

type SearchPageProps = {
  searchParams: Promise<SearchParamsInput>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  // 一覧画面から「検索条件を変える」で戻ってきた場合に、
  // 選び直したい項目だけ触れば済むよう前回の条件を復元する。
  const values = toFormValues(await searchParams);

  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">山を探す</h1>
          <p className="text-sm text-content-inverse/80">
            条件を選んで検索してください。「指定なし」の項目は絞り込みません。
          </p>
        </header>

        <section className="border-ui border-content-inverse/20 bg-surface-inverse/65 p-6">
          <MountainSearchForm values={values} />
        </section>
      </div>
    </main>
  );
}
