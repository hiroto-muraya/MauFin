import { describe, expect, it } from "vitest";
import {
  APP_ROUTES,
  climbPlanDocumentApiPath,
  GUEST_ONLY_ROUTE_PREFIXES,
  matchesRoutePrefix,
  mountainDetailPath,
  PLAN_MOUNTAIN_PARAM,
  PUBLIC_ROUTE_PREFIXES,
  planDocumentPath,
  planPathForMountain,
} from "@/config/navigation";

describe("matchesRoutePrefix", () => {
  it("完全一致を判定する", () => {
    expect(matchesRoutePrefix("/login", ["/login"])).toBe(true);
  });

  it("配下のパスを判定する", () => {
    expect(matchesRoutePrefix("/auth/confirm", ["/auth"])).toBe(true);
    expect(matchesRoutePrefix("/auth/a/b", ["/auth"])).toBe(true);
  });

  it("区切りをまたがない前方一致は一致とみなさない", () => {
    // /loginx が /login の保護対象から漏れると、意図せず公開されてしまう。
    expect(matchesRoutePrefix("/loginx", ["/login"])).toBe(false);
    expect(matchesRoutePrefix("/authentication", ["/auth"])).toBe(false);
  });

  it("無関係なパスを弾く", () => {
    expect(matchesRoutePrefix("/search", ["/login", "/signup"])).toBe(false);
    expect(matchesRoutePrefix("/", ["/login"])).toBe(false);
  });

  it("候補が空なら常に一致しない", () => {
    expect(matchesRoutePrefix("/login", [])).toBe(false);
  });
});

describe("ルートの公開範囲", () => {
  it("検索画面と一覧画面は認証が必要な扱いになっている", () => {
    expect(matchesRoutePrefix(APP_ROUTES.search, PUBLIC_ROUTE_PREFIXES)).toBe(
      false,
    );
    expect(
      matchesRoutePrefix(APP_ROUTES.searchResults, PUBLIC_ROUTE_PREFIXES),
    ).toBe(false);
  });

  it("マイページとトップは認証が必要な扱いになっている", () => {
    expect(matchesRoutePrefix(APP_ROUTES.myPage, PUBLIC_ROUTE_PREFIXES)).toBe(
      false,
    );
    expect(matchesRoutePrefix(APP_ROUTES.home, PUBLIC_ROUTE_PREFIXES)).toBe(
      false,
    );
  });

  it("ログインと新規登録は未ログインでも見られる", () => {
    expect(matchesRoutePrefix(APP_ROUTES.login, PUBLIC_ROUTE_PREFIXES)).toBe(
      true,
    );
    expect(matchesRoutePrefix(APP_ROUTES.signUp, PUBLIC_ROUTE_PREFIXES)).toBe(
      true,
    );
    expect(
      matchesRoutePrefix(APP_ROUTES.authConfirm, PUBLIC_ROUTE_PREFIXES),
    ).toBe(true);
  });

  it("ログイン済みならログイン画面と新規登録画面には留まらせない", () => {
    expect(
      matchesRoutePrefix(APP_ROUTES.login, GUEST_ONLY_ROUTE_PREFIXES),
    ).toBe(true);
    expect(
      matchesRoutePrefix(APP_ROUTES.signUp, GUEST_ONLY_ROUTE_PREFIXES),
    ).toBe(true);
    expect(
      matchesRoutePrefix(APP_ROUTES.search, GUEST_ONLY_ROUTE_PREFIXES),
    ).toBe(false);
  });

  it("山詳細画面は認証が必要な扱いになっている", () => {
    expect(
      matchesRoutePrefix(mountainDetailPath(1), PUBLIC_ROUTE_PREFIXES),
    ).toBe(false);
  });

  it("一覧画面のパスは検索画面の配下にある", () => {
    expect(APP_ROUTES.searchResults.startsWith(`${APP_ROUTES.search}/`)).toBe(
      true,
    );
  });
});

describe("mountainDetailPath", () => {
  it("IDから山詳細画面のパスを組み立てる", () => {
    expect(mountainDetailPath(8)).toBe("/mountains/8");
  });

  it("山の一覧ルートの配下に置く", () => {
    expect(mountainDetailPath(8).startsWith(`${APP_ROUTES.mountains}/`)).toBe(
      true,
    );
  });
});

describe("planPathForMountain", () => {
  it("登る山を登山計画画面へ引き継ぐ", () => {
    expect(planPathForMountain(8)).toBe(
      `${APP_ROUTES.plans}?${PLAN_MOUNTAIN_PARAM}=8`,
    );
  });
});

describe("登山計画書のパス", () => {
  it("画面は登山計画の配下に、計画IDで組み立てる", () => {
    expect(planDocumentPath(7)).toBe("/plans/7/document");
  });

  it("APIは作成と更新で同じパスを使う", () => {
    expect(climbPlanDocumentApiPath(7)).toBe("/api/plans/7/document");
  });
});
