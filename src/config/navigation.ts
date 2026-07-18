export const APP_ROUTES = {
  home: "/",
  search: "/search",
  plans: "/plans",
  newRecord: "/records/new",
  myPage: "/mypage",
} as const;

export const HEADER_NAVIGATION_ITEMS = [
  { href: APP_ROUTES.search, label: "山を探す" },
  { href: APP_ROUTES.plans, label: "登山計画" },
] as const;

export const HOME_ACTIONS = [
  {
    href: APP_ROUTES.search,
    title: "登山計画を始める",
    description: "条件から山を探す",
    linkVariant: "primary",
  },
  {
    href: APP_ROUTES.newRecord,
    title: "登山記録を作成",
    description: "登った山を記録する",
    linkVariant: "secondary",
  },
] as const;
