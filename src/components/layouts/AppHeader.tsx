import { HeaderLogoLink } from "@/components/layouts/HeaderLogoLink";
import { AppLink } from "@/components/ui/AppLink";
import { isSignUpEnabled } from "@/config/features";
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
        <HeaderLogoLink
          href={user === null ? APP_ROUTES.login : APP_ROUTES.home}
          // 新規登録は招待制のため、ロゴの連続タップでだけ入口を開く(ログイン済みでは不要)。
          signUpHref={
            user === null && isSignUpEnabled() ? APP_ROUTES.signUp : undefined
          }
        />

        <nav aria-label="メインナビゲーション">
          {user === null ? (
            <ul className="flex items-center gap-4 text-sm font-medium whitespace-nowrap sm:gap-7 sm:text-base">
              <li>
                <AppLink
                  href={APP_ROUTES.login}
                  aria-label="ログイン"
                  variant="headerAction"
                  icon="login"
                >
                  <span className="hidden sm:inline">ログイン</span>
                </AppLink>
              </li>
            </ul>
          ) : (
            <ul className="flex items-center gap-4 text-sm font-medium whitespace-nowrap sm:gap-7 sm:text-base">
              {HEADER_NAVIGATION_ITEMS.map((item) => (
                <li key={item.href}>
                  <AppLink
                    href={item.href}
                    aria-label={item.label}
                    icon={item.icon}
                  >
                    <span className="hidden sm:inline">{item.label}</span>
                  </AppLink>
                </li>
              ))}
              <li>
                <AppLink
                  href={APP_ROUTES.myPage}
                  aria-label="マイページ"
                  variant="headerAction"
                  icon="person"
                >
                  <span className="hidden sm:inline">マイページ</span>
                </AppLink>
              </li>
            </ul>
          )}
        </nav>
      </div>
    </header>
  );
}
