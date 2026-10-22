import { APP_ROUTES } from "@/config/navigation";

/**
 * ページ遷移に付ける種類。`::view-transition-*(.<種類>)` のクラス名としても使う。
 *
 * 画面の階層を深く進むときは左へ、浅く戻るときは右へ流す。
 * 横の向きで「進んだのか戻ったのか」を伝え、今どこにいるかを見失わないようにする。
 */
export const PAGE_TRANSITION = {
  forward: "nav-forward",
  back: "nav-back",
  /** 階層が同じ、または判定できない遷移。向きを持たない穏やかな切り替えにする。 */
  fade: "page-fade",
} as const;

type RouteDepthRule = {
  matches: (pathname: string) => boolean;
  depth: number;
};

const PLAN_DOCUMENT_PATTERN = new RegExp(
  `^${APP_ROUTES.plans}/[^/]+/document$`,
);
const MOUNTAIN_DETAIL_PATTERN = new RegExp(`^${APP_ROUTES.mountains}/[^/]+$`);

/**
 * 画面の階層。登山計画を立てる流れ（検索 → 一覧 → 詳細 → 計画 → 計画書）を
 * 奥へ進む向きとして数字を振る。上から順に照合し、最初に当てはまったものを使う。
 */
const ROUTE_DEPTH_RULES: readonly RouteDepthRule[] = [
  { matches: (path) => PLAN_DOCUMENT_PATTERN.test(path), depth: 5 },
  { matches: (path) => path === APP_ROUTES.plans, depth: 4 },
  { matches: (path) => MOUNTAIN_DETAIL_PATTERN.test(path), depth: 3 },
  { matches: (path) => path === APP_ROUTES.searchResults, depth: 2 },
  { matches: (path) => path === APP_ROUTES.search, depth: 1 },
  { matches: (path) => path === APP_ROUTES.myPage, depth: 1 },
  { matches: (path) => path === APP_ROUTES.newRecord, depth: 1 },
  { matches: (path) => path === APP_ROUTES.home, depth: 0 },
];

/** 画面の階層を返す。階層を決めていない画面はnull。 */
export function routeDepth(pathname: string): number | null {
  return (
    ROUTE_DEPTH_RULES.find((rule) => rule.matches(pathname))?.depth ?? null
  );
}

/**
 * 遷移元と遷移先から、ページ遷移の種類を決める。
 * 行き先ごとにリンクへ向きを書かせると付け忘れが出るため、階層から自動で決める。
 */
export function pageTransitionType(
  fromPathname: string,
  toPathname: string,
): string {
  const from = routeDepth(fromPathname);
  const to = routeDepth(toPathname);

  if (from === null || to === null || from === to) {
    return PAGE_TRANSITION.fade;
  }
  return to > from ? PAGE_TRANSITION.forward : PAGE_TRANSITION.back;
}

/**
 * 画面をまたいで同じものとして動かす山名の名前。
 * 一覧のカード → 詳細 → 登山計画で同じ山名が大きさと位置を変えて移り、
 * 選んだ山を追い続けていることが伝わるようにする。1画面に同じ名前は1つだけ置ける。
 */
export function mountainNameTransitionName(mountainId: number): string {
  return `mountain-name-${mountainId}`;
}

/** 共通ヘッダーの名前。globals.css でこの名前のアニメーションを止める。 */
export const SITE_HEADER_TRANSITION_NAME = "site-header";

/**
 * ホーム画面の手前の山の名前。ホームの山と、他の画面の右端に置く山のあしらいに同じ名前を付け、
 * ホームから離れるときは山が右へ退いてあしらいになり、戻るときはあしらいが広がって山に戻るように見せる。
 */
export const HOME_MOUNTAIN_TRANSITION_NAME = "home-mountain";

/** ホーム画面の空の名前。本文と切り離し、スライドさせずにフェードだけで出入りさせる。 */
export const HOME_SKY_TRANSITION_NAME = "home-sky";
