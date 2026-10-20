import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { APP_ROUTES, mountainDetailPath } from "@/config/navigation";
import { HOME_MOUNTAIN_TRANSITION_NAME } from "@/config/transitions";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname }));

const { MountainAccent, showsMountainAccent } = await import(
  "@/components/layouts/MountainAccent"
);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("showsMountainAccent", () => {
  it("ホーム以外のアプリの画面には置く", () => {
    for (const path of [
      APP_ROUTES.search,
      APP_ROUTES.searchResults,
      mountainDetailPath(1),
      APP_ROUTES.plans,
      APP_ROUTES.newRecord,
      APP_ROUTES.myPage,
    ]) {
      expect(showsMountainAccent(path), path).toBe(true);
    }
  });

  // ホームは山そのものを描くため、同じ遷移名が1画面に2つ並んでしまう。
  it("ホームには置かない", () => {
    expect(showsMountainAccent(APP_ROUTES.home)).toBe(false);
  });

  // 空の背景に隠れていても、遷移の間だけ山が浮き出てしまう。
  it("ログイン・新規登録には置かない", () => {
    expect(showsMountainAccent(APP_ROUTES.login)).toBe(false);
    expect(showsMountainAccent(APP_ROUTES.signUp)).toBe(false);
  });
});

describe("MountainAccent", () => {
  it("ホームの山と同じ遷移名を持ち、読み上げには乗らない", () => {
    usePathname.mockReturnValue(APP_ROUTES.search);
    const { container } = render(<MountainAccent />);

    const accent = container.firstElementChild;
    expect(accent).toHaveAttribute("aria-hidden", "true");
    expect(accent).toHaveStyle({
      viewTransitionName: HOME_MOUNTAIN_TRANSITION_NAME,
    });
  });

  it("置かない画面では何も描画しない", () => {
    usePathname.mockReturnValue(APP_ROUTES.home);
    const { container } = render(<MountainAccent />);

    expect(container).toBeEmptyDOMElement();
  });
});
