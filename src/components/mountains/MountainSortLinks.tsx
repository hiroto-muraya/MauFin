import { AppLink } from "@/components/ui/AppLink";
import { SORT_OPTIONS } from "@/config/mountains";
import { APP_ROUTES } from "@/config/navigation";
import { toSearchParamsWithSort } from "@/lib/mountains/criteria";
import type { SearchCriteria } from "@/lib/mountains/types";

type MountainSortLinksProps = {
  criteria: SearchCriteria;
};

/**
 * 並び替えをリンクで表現する。
 * URLを差し替えるだけで済むため、一覧画面をServer Componentのまま保てる。
 */
export function MountainSortLinks({ criteria }: MountainSortLinksProps) {
  return (
    <nav aria-label="並び替え" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-content-inverse/70">並び替え</span>

      <ul className="flex flex-wrap gap-2">
        {SORT_OPTIONS.map((option) => {
          const isCurrent = criteria.sort === option.value;
          const params = toSearchParamsWithSort(criteria, option.value);

          return (
            <li key={option.value}>
              <AppLink
                href={`${APP_ROUTES.searchResults}?${params.toString()}`}
                variant={isCurrent ? "chipCurrent" : "chip"}
                icon={option.icon}
                aria-current={isCurrent ? "true" : undefined}
              >
                {option.label}
              </AppLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
