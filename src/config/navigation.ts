import type { MyPageTab } from "@/config/mypage";

export const APP_ROUTES = {
  home: "/",
  login: "/login",
  signUp: "/signup",
  authConfirm: "/auth/confirm",
  search: "/search",
  searchResults: "/search/results",
  mountains: "/mountains",
  plans: "/plans",
  records: "/records",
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

/** 登山計画画面へ「登る山」を引き継ぐURLパラメータ名。 */
export const PLAN_MOUNTAIN_PARAM = "mountain";

/** マイページで開く一覧を指すURLパラメータ名。 */
export const MYPAGE_TAB_PARAM = "tab";

/**
 * マイページの一覧を指定して開くパス。
 * 登録を終えた画面から、登録したものが並ぶ一覧へ直接案内するために使う。
 */
export function myPageTabPath(tab: MyPageTab): string {
  return `${APP_ROUTES.myPage}?${MYPAGE_TAB_PARAM}=${tab}`;
}

/** 登山記録マップの、地方ごとの画面のパス。 */
export function recordRegionPath(regionId: string): string {
  return `${APP_ROUTES.records}/${regionId}`;
}

/** 山詳細画面のパス。IDが動的に決まるため、定数ではなく関数で組み立てる。 */
export function mountainDetailPath(mountainId: number): string {
  return `${APP_ROUTES.mountains}/${mountainId}`;
}

/**
 * 登山計画画面へ登る山を引き継ぐパス。
 * 仕様書7-1の「山詳細画面から自動的に引き継ぐ」を、画面のパスではなくURLパラメータで行う。
 */
export function planPathForMountain(mountainId: number): string {
  return `${APP_ROUTES.plans}?${PLAN_MOUNTAIN_PARAM}=${mountainId}`;
}

/**
 * 登山計画書画面のパス。
 * 計画書は登録済みの計画1件に1つだけ作るため、計画IDの下に置く。
 */
export function planDocumentPath(planId: number): string {
  return `${APP_ROUTES.plans}/${planId}/document`;
}

/** APIのパス。画面のパスと混ざらないよう別に持つ。 */
export const API_ROUTES = {
  mountains: "/api/mountains",
  plans: "/api/plans",
  records: "/api/records",
  myPageCandidates: "/api/mypage/candidates",
  myPagePlans: "/api/mypage/plans",
  myPageRecords: "/api/mypage/records",
} as const;

/** 登山候補削除APIのパス。候補IDが動的に決まるため関数で組み立てる。 */
export function myPageCandidateApiPath(candidateId: number): string {
  return `${API_ROUTES.myPageCandidates}/${candidateId}`;
}

/** 登山候補追加APIのパス。山IDが動的に決まるため関数で組み立てる。 */
export function mountainCandidatesApiPath(mountainId: number): string {
  return `${API_ROUTES.mountains}/${mountainId}/candidates`;
}

/** 登山計画登録APIのパス。山詳細と同じく、IDが動的に決まるため関数で組み立てる。 */
export function climbPlansApiPath(mountainId: number): string {
  return `${API_ROUTES.mountains}/${mountainId}/plans`;
}

/** 登山計画書APIのパス。作成（POST）と更新（PUT）で同じパスを使う。 */
export function climbPlanDocumentApiPath(planId: number): string {
  return `${API_ROUTES.plans}/${planId}/document`;
}

export const HEADER_NAVIGATION_ITEMS = [
  { href: APP_ROUTES.search, label: "山を探す", icon: "search" },
  { href: APP_ROUTES.plans, label: "登山計画", icon: "plan" },
  { href: APP_ROUTES.records, label: "登山記録", icon: "record" },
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
