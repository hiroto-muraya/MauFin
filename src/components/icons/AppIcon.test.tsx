import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppIcon } from "./AppIcon";
import { APP_ICON_NAMES, ICON_SHAPES } from "./registry";

function renderIcon(ui: React.ReactElement): SVGSVGElement {
  const { container } = render(ui);
  const svg = container.querySelector("svg");

  if (svg === null) {
    throw new Error("アイコンが描画されていない");
  }

  return svg;
}

describe("AppIcon", () => {
  it.each(APP_ICON_NAMES)("%s の形をすべて描く", (name) => {
    const svg = renderIcon(<AppIcon name={name} />);

    expect(svg.children).toHaveLength(ICON_SHAPES[name].length);
  });

  it("既定では装飾として扱い、読み上げから外す", () => {
    const svg = renderIcon(<AppIcon name="search" />);

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
  });

  // ボタンの文字とアイコンが二重に読み上げられないことは、隣の文字がある前提の既定値で担保する。
  it("labelを渡したときだけ画像として読み上げる", () => {
    render(<AppIcon name="search" label="検索" />);

    expect(screen.getByRole("img", { name: "検索" })).toBeInTheDocument();
  });

  it("表示サイズを指定できる", () => {
    const svg = renderIcon(<AppIcon name="search" size="xl" />);

    expect(svg).toHaveClass("size-8");
  });

  it("配色はアプリ共通の設定に従うため、既定では色を上書きしない", () => {
    const svg = renderIcon(<AppIcon name="search" />);

    expect(svg.style.getPropertyValue("--theme-icon-color-main")).toBe("");
    expect(svg.style.getPropertyValue("--theme-icon-color-sub")).toBe("");
  });

  it("このアイコンだけ配色を差し替えられる", () => {
    const svg = renderIcon(
      <AppIcon name="search" colors={{ main: "#ffffff", sub: "#123456" }} />,
    );

    expect(svg.style.getPropertyValue("--theme-icon-color-main")).toBe(
      "#ffffff",
    );
    expect(svg.style.getPropertyValue("--theme-icon-color-sub")).toBe(
      "#123456",
    );
  });

  it("既定ではlift（重なりが濃くなる動き）になる", () => {
    const svg = renderIcon(<AppIcon name="search" />);

    expect(svg).toHaveClass("icon-motion-lift");
  });

  it("絵の意味に合う動きを持つアイコンはその動きになる", () => {
    // 実際にどう動くかはCSSが持つため、ここでは割り当てだけを見る。
    expect(renderIcon(<AppIcon name="arrowRight" />)).toHaveClass(
      "icon-motion-forward",
    );
    expect(renderIcon(<AppIcon name="arrowLeft" />)).toHaveClass(
      "icon-motion-back",
    );
  });

  it("main色とsub色を別々に塗り分ける", () => {
    // person は main の面（頭）と sub の面（体）でできている。
    const svg = renderIcon(<AppIcon name="person" />);
    const classNames = Array.from(svg.children).map((child) =>
      child.getAttribute("class"),
    );

    expect(classNames.some((name) => name?.includes("icon-face-main"))).toBe(
      true,
    );
    expect(classNames.some((name) => name?.includes("icon-face-sub"))).toBe(
      true,
    );
  });
});
