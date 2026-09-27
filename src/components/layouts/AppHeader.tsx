import Image from "next/image";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES, HEADER_NAVIGATION_ITEMS } from "@/config/navigation";
import { SITE_HEADER_TRANSITION_NAME } from "@/config/transitions";
import { getAuthenticatedUser } from "@/lib/auth/session";

export async function AppHeader() {
  const user = await getAuthenticatedUser();

  return (
    <header
      // ページ遷移で本文が流れても、ヘッダーは動かさず位置の手掛かりとして残す。
      style={{ viewTransitionName: SITE_HEADER_TRANSITION_NAME }}
      className="fixed inset-x-0 top-0 z-50 print:hidden bg-linear-to-b from-scrim/30 to-transparent px-3 py-2 text-content-inverse sm:px-4 sm:py-4 lg:px-6"
    >
      <div className="mx-auto flex w-full items-center justify-between gap-6">
        <AppLink
          href={user === null ? APP_ROUTES.login : APP_ROUTES.home}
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
          {user === null ? (
            <ul className="flex items-center gap-4 text-sm font-medium whitespace-nowrap sm:gap-7 sm:text-base">
              <li>
                <AppLink
                  href={APP_ROUTES.login}
                  variant="headerAction"
                  icon="login"
                >
                  ログイン
                </AppLink>
              </li>
            </ul>
          ) : (
            <ul className="flex items-center gap-4 text-sm font-medium whitespace-nowrap sm:gap-7 sm:text-base">
              {HEADER_NAVIGATION_ITEMS.map((item) => (
                <li key={item.href}>
                  <AppLink href={item.href} icon={item.icon}>
                    {item.label}
                  </AppLink>
                </li>
              ))}
              <li>
                <AppLink
                  href={APP_ROUTES.myPage}
                  variant="headerAction"
                  icon="person"
                >
                  マイページ
                </AppLink>
              </li>
            </ul>
          )}
        </nav>
      </div>
    </header>
  );
}
