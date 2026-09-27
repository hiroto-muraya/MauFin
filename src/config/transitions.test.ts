import { describe, expect, it } from "vitest";
import {
  APP_ROUTES,
  mountainDetailPath,
  planDocumentPath,
} from "@/config/navigation";
import {
  PAGE_TRANSITION,
  pageTransitionType,
  routeDepth,
} from "@/config/transitions";

describe("routeDepth", () => {
  it("登山計画を立てる流れに沿って奥ほど深くなる", () => {
    const flow = [
      APP_ROUTES.home,
      APP_ROUTES.search,
      APP_ROUTES.searchResults,
      mountainDetailPath(1),
      APP_ROUTES.plans,
      planDocumentPath(1),
    ].map(routeDepth);

    for (let index = 1; index < flow.length; index++) {
      expect(flow[index]).toBeGreaterThan(flow[index - 1] ?? Number.NaN);
    }
  });

  it("階層を決めていない画面はnullを返す", () => {
    expect(routeDepth("/unknown")).toBeNull();
    // 計画書の配下のように見えても、形が違えば当てはめない。
    expect(routeDepth(`${APP_ROUTES.plans}/1/other`)).toBeNull();
  });
});

describe("pageTransitionType", () => {
  it("奥へ進むときはnav-forwardにする", () => {
    expect(pageTransitionType(mountainDetailPath(1), APP_ROUTES.plans)).toBe(
      PAGE_TRANSITION.forward,
    );
  });

  it("手前へ戻るときはnav-backにする", () => {
    expect(pageTransitionType(planDocumentPath(1), APP_ROUTES.search)).toBe(
      PAGE_TRANSITION.back,
    );
  });

  it("同じ階層どうしは向きを持たない切り替えにする", () => {
    expect(pageTransitionType(APP_ROUTES.search, APP_ROUTES.myPage)).toBe(
      PAGE_TRANSITION.fade,
    );
  });

  it("階層が分からない画面との行き来も向きを持たない切り替えにする", () => {
    expect(pageTransitionType(APP_ROUTES.login, APP_ROUTES.home)).toBe(
      PAGE_TRANSITION.fade,
    );
  });
});
