import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import { MOUNTAIN_DETAIL_MESSAGES } from "@/lib/mountains/messages";

/**
 * 存在しない山IDを開いたときの画面。
 * 検索条件を引き継げないため、戻り先は一覧ではなく検索画面にする。
 */
export default function MountainNotFound() {
  return (
    <main className="min-h-dvh w-full bg-brand px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <section
          className="flex flex-col items-start gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
          aria-labelledby="not-found-heading"
        >
          <h1 id="not-found-heading" className="text-2xl font-bold">
            {MOUNTAIN_DETAIL_MESSAGES.notFound}
          </h1>
          <p className="text-sm text-content-inverse/80">
            URLが変わったか、山が削除された可能性があります。
          </p>
          <AppLink
            href={APP_ROUTES.search}
            variant="action"
            icon="search"
            className="mt-1"
          >
            山を探す
          </AppLink>
        </section>
      </div>
    </main>
  );
}
