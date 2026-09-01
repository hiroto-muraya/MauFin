export const APP_ROUTES = {
  home: "/",
  login: "/login",
  signUp: "/signup",
  authConfirm: "/auth/confirm",
  search: "/search",
  searchResults: "/search/results",
  plans: "/plans",
  newRecord: "/records/new",
  myPage: "/mypage",
} as const;

/** 未ログインでも閲覧できる画面。これ以外はproxyでログイン画面へ退避させる。 */
export const PUBLIC_ROUTE_PREFIXES = [
  APP_ROUTES.login,
  APP_ROUTES.signUp,
  "/auth",
] as const;

/** ログイン済みの場合はトップ画面へ戻す画面。 */
export const GUEST_ONLY_ROUTE_PREFIXES = [
  APP_ROUTES.login,
  APP_ROUTES.signUp,
] as const;

export function matchesRoutePrefix(
  pathname: string,
  prefixes: readonly string[],
): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export const HEADER_NAVIGATION_ITEMS = [
  { href: APP_ROUTES.search, label: "山を探す", icon: "search" },
  { href: APP_ROUTES.plans, label: "登山計画", icon: "plan" },
] as const;

export const HOME_ACTIONS = [
  {
    href: APP_ROUTES.search,
    title: "登山計画を始める",
    description: "条件から山を探す",
    linkVariant: "primary",
    icon: "mountain",
  },
  {
    href: APP_ROUTES.newRecord,
    title: "登山記録を作成",
    description: "登った山を記録する",
    linkVariant: "secondary",
    icon: "record",
  },
] as const;
