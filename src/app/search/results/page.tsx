import type { Metadata } from "next";
import { MountainCard } from "@/components/mountains/MountainCard";
import { MountainSortLinks } from "@/components/mountains/MountainSortLinks";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES, mountainDetailPath } from "@/config/navigation";
import {
  parseSearchCriteria,
  type SearchParamsInput,
  toSearchParams,
} from "@/lib/mountains/criteria";
import { describeCriteria } from "@/lib/mountains/format";
import {
  MOUNTAIN_EMPTY_DESCRIPTION,
  MOUNTAIN_EMPTY_HEADING,
} from "@/lib/mountains/messages";
import { searchMountains } from "@/lib/mountains/search";
import type {
  MountainSearchResult,
  SearchCriteria,
} from "@/lib/mountains/types";

export const metadata: Metadata = {
  title: "検索結果 | MauFin",
  description: "検索条件に合う山の一覧を表示します",
};

type SearchResultsPageProps = {
  searchParams: Promise<SearchParamsInput>;
};

type ResultsBodyProps = {
  result: MountainSearchResult;
  criteria: SearchCriteria;
  backToSearchHref: string;
  /** 詳細画面へ引き継ぐ検索条件。 */
  criteriaParams: string;
};

function ResultsBody({
  result,
  criteria,
  backToSearchHref,
  criteriaParams,
}: ResultsBodyProps) {
  if (!result.ok) {
    return <AppAlert tone="danger">{result.message}</AppAlert>;
  }

  if (result.mountains.length === 0) {
    return (
      <section
        className="flex flex-col items-start gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
        aria-labelledby="empty-heading"
      >
        <h2 id="empty-heading" className="text-lg font-bold">
          {MOUNTAIN_EMPTY_HEADING}
        </h2>
        <p className="text-sm text-content-inverse/80">
          {MOUNTAIN_EMPTY_DESCRIPTION}
        </p>
        <AppLink
          href={backToSearchHref}
          variant="action"
          icon="filter"
          className="mt-1"
        >
          検索条件を変える
        </AppLink>
      </section>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-content-inverse/80">
          {result.mountains.length}件
        </p>
        <MountainSortLinks criteria={criteria} />
      </div>

      <ul className="flex flex-col gap-3">
        {result.mountains.map((mountain) => (
          <li key={mountain.id}>
            {/*
              詳細画面には検索条件をそのまま渡す。
              詳細画面から「検索結果に戻る」で同じ一覧へ帰すために要る。
            */}
            <MountainCard
              mountain={mountain}
              href={`${mountainDetailPath(mountain.id)}?${criteriaParams}`}
            />
          </li>
        ))}
      </ul>

      <AppLink
        href={backToSearchHref}
        variant="chip"
        icon="filter"
        className="self-start"
      >
        検索条件を変える
      </AppLink>
    </>
  );
}

export default async function SearchResultsPage({
  searchParams,
}: SearchResultsPageProps) {
  const criteria = parseSearchCriteria(await searchParams);
  const result = await searchMountains(criteria);
  const criteriaParams = toSearchParams(criteria).toString();
  const backToSearchHref = `${APP_ROUTES.search}?${criteriaParams}`;

  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold">検索結果</h1>
          <ul
            aria-label="適用中の検索条件"
            className="flex flex-wrap gap-2 text-xs text-content-inverse/90"
          >
            {describeCriteria(criteria).map((label) => (
              <li
                key={label}
                className="border-hairline border-content-inverse/30 px-2 py-0.5"
              >
                {label}
              </li>
            ))}
          </ul>
        </header>

        <ResultsBody
          result={result}
          criteria={criteria}
          backToSearchHref={backToSearchHref}
          criteriaParams={criteriaParams}
        />
      </div>
    </main>
  );
}
