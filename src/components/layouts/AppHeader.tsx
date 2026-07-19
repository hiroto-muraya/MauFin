import Image from "next/image";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES, HEADER_NAVIGATION_ITEMS } from "@/config/navigation";

export function AppHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-linear-to-b from-scrim/30 to-transparent px-3 py-2 text-content-inverse sm:px-4 sm:py-4 lg:px-6">
      <div className="mx-auto flex w-full items-center justify-between gap-6">
        <AppLink
          href={APP_ROUTES.home}
          aria-label="MauFin ホーム"
          variant="brand"
        >
          <Image
            src="/logo-transparent.svg"
            alt="MauFin"
            width={64}
            height={32}
            priority
          />
        </AppLink>

        <nav aria-label="メインナビゲーション">
          <ul className="flex items-center gap-4 text-sm font-medium whitespace-nowrap sm:gap-7 sm:text-base">
            {HEADER_NAVIGATION_ITEMS.map((item) => (
              <li key={item.href}>
                <AppLink href={item.href}>{item.label}</AppLink>
              </li>
            ))}
            <li>
              <AppLink href={APP_ROUTES.myPage} variant="headerAction">
                マイページ
              </AppLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
