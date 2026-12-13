import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/login",
}));
vi.mock("next/image", () => ({
  // biome-ignore lint/performance/noImgElement: テストではnext/imageを素の画像に置き換える
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));

const { AriaRouterProvider } = await import(
  "@/components/providers/AriaRouterProvider"
);
const {
  HeaderLogoLink,
  registerTap,
  SECRET_TAP_COUNT,
  SECRET_TAP_INTERVAL_MS,
} = await import("@/components/layouts/HeaderLogoLink");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("registerTap", () => {
  const empty = { count: 0, lastAt: 0 };

  it("規定回数ちょうどで開き、数え直す", () => {
    let state = empty;
    for (let i = 1; i < SECRET_TAP_COUNT; i += 1) {
      const result = registerTap(state, 1000 + i * 100);
      expect(result.opened).toBe(false);
      state = result.state;
    }

    const last = registerTap(state, 1000 + SECRET_TAP_COUNT * 100);

    expect(last.opened).toBe(true);
    expect(last.state).toEqual(empty);
  });

  it("間隔が空きすぎたら数え直す", () => {
    let state = empty;
    for (let i = 0; i < SECRET_TAP_COUNT - 1; i += 1) {
      state = registerTap(state, 1000 + i * 100).state;
    }

    const late = registerTap(
      state,
      1000 + (SECRET_TAP_COUNT - 2) * 100 + SECRET_TAP_INTERVAL_MS + 1,
    );

    expect(late.opened).toBe(false);
    expect(late.state.count).toBe(1);
  });

  it("間隔がちょうど上限なら連続として数える", () => {
    const first = registerTap(empty, 1000);
    const second = registerTap(first.state, 1000 + SECRET_TAP_INTERVAL_MS);

    expect(second.state.count).toBe(2);
  });
});

describe("HeaderLogoLink", () => {
  it("新規登録が有効なら、5回目のタップで新規登録画面へ進む", async () => {
    const user = userEvent.setup();
    render(<HeaderLogoLink href="/login" signUpHref="/signup" />);
    const logo = screen.getByRole("link", { name: "MauFin ホーム" });

    for (let i = 0; i < SECRET_TAP_COUNT - 1; i += 1) {
      await user.click(logo);
    }
    expect(push).not.toHaveBeenCalled();

    await user.click(logo);

    expect(push).toHaveBeenCalledExactlyOnceWith("/signup");
  });

  it("5回目はリンク本来の遷移(ログイン画面)を起こさず、新規登録画面だけへ進む", async () => {
    const user = userEvent.setup();
    // 実際のヘッダーと同じく、react-aria のリンクをルーターへつないで確認する。
    render(
      <AriaRouterProvider>
        <HeaderLogoLink href="/login" signUpHref="/signup" />
      </AriaRouterProvider>,
    );
    const logo = screen.getByRole("link", { name: "MauFin ホーム" });

    for (let i = 0; i < SECRET_TAP_COUNT - 1; i += 1) {
      await user.click(logo);
    }
    expect(push).toHaveBeenCalledTimes(SECRET_TAP_COUNT - 1);
    expect(push.mock.calls.every(([href]) => href === "/login")).toBe(true);

    push.mockClear();
    await user.click(logo);

    expect(push).toHaveBeenCalledTimes(1);
    expect(push.mock.calls[0]?.[0]).toBe("/signup");
  });

  it("4回では進まない", async () => {
    const user = userEvent.setup();
    render(<HeaderLogoLink href="/login" signUpHref="/signup" />);
    const logo = screen.getByRole("link", { name: "MauFin ホーム" });

    for (let i = 0; i < SECRET_TAP_COUNT - 1; i += 1) {
      await user.click(logo);
    }

    expect(push).not.toHaveBeenCalledWith("/signup");
  });

  it("新規登録が無効なら、何回タップしても進まない", async () => {
    const user = userEvent.setup();
    render(<HeaderLogoLink href="/login" />);
    const logo = screen.getByRole("link", { name: "MauFin ホーム" });

    for (let i = 0; i < SECRET_TAP_COUNT * 2; i += 1) {
      await user.click(logo);
    }

    expect(push).not.toHaveBeenCalledWith("/signup");
  });

  it("通常のリンクとして遷移先を持つ", () => {
    render(<HeaderLogoLink href="/login" signUpHref="/signup" />);

    expect(screen.getByRole("link", { name: "MauFin ホーム" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
