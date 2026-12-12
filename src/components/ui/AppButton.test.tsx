import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppButton } from "./AppButton";

describe("AppButton", () => {
  it("アイコンを付けても読み上げ名はラベルのままにする", () => {
    render(<AppButton icon="search">検索</AppButton>);

    // アイコンが読み上げられると「検索 検索」のように重複してしまう。
    expect(screen.getByRole("button", { name: "検索" })).toBeInTheDocument();
  });

  it("指定したアイコンを描く", () => {
    const { container } = render(
      <AppButton icon="logout">ログアウト</AppButton>,
    );

    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("アイコンを指定しなければ描かない", () => {
    const { container } = render(<AppButton>検索</AppButton>);

    expect(container.querySelector("svg")).toBeNull();
  });
});
