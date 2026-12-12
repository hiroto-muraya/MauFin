import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppLink } from "@/components/ui/AppLink";
import {
  APP_ROUTES,
  mountainDetailPath,
  planPathForMountain,
} from "@/config/navigation";
import { PAGE_TRANSITION } from "@/config/transitions";

const { push, pathname } = vi.hoisted(() => ({
  push: vi.fn(),
  pathname: { current: "/" },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => pathname.current,
}));

const { AriaRouterProvider } = await import(
  "@/components/providers/AriaRouterProvider"
);

function renderLink(href: string) {
  render(
    <AriaRouterProvider>
      <AppLink href={href}>移動</AppLink>
    </AriaRouterProvider>,
  );
  return screen.getByRole("link", { name: "移動" });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AriaRouterProvider", () => {
  it("奥の画面へのリンクは進む向きの遷移として送る", async () => {
    pathname.current = mountainDetailPath(1);
    const user = userEvent.setup();

    await user.click(renderLink(planPathForMountain(1)));

    // 検索条件は階層の判定に使わず、行き先のURLにはそのまま残す。
    expect(push).toHaveBeenCalledWith(planPathForMountain(1), {
      transitionTypes: [PAGE_TRANSITION.forward],
    });
  });

  it("手前の画面へのリンクは戻る向きの遷移として送る", async () => {
    pathname.current = APP_ROUTES.plans;
    const user = userEvent.setup();

    await user.click(renderLink(APP_ROUTES.search));

    expect(push).toHaveBeenCalledWith(APP_ROUTES.search, {
      transitionTypes: [PAGE_TRANSITION.back],
    });
  });
});
