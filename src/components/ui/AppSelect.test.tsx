import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";

const OPTIONS: AppSelectOption[] = [
  { value: "any", label: "指定なし" },
  { value: "長野県", label: "長野県" },
  { value: "東京都", label: "東京都" },
];

function renderSelect(defaultSelectedKey = "any") {
  return render(
    <AppSelect
      name="region"
      label="地域"
      options={OPTIONS}
      defaultSelectedKey={defaultSelectedKey}
    />,
  );
}

describe("AppSelect", () => {
  it("ラベルを表示する", () => {
    renderSelect();

    expect(screen.getByText("地域")).toBeInTheDocument();
  });

  it("フォーム送信用のネイティブselectを描画する", () => {
    // これが無いと next/form の GET 送信に検索条件が乗らない。
    const { container } = renderSelect();

    const hiddenSelect = container.querySelector('select[name="region"]');
    expect(hiddenSelect).not.toBeNull();
  });

  it("初期選択がネイティブselectとトリガーの両方に反映される", () => {
    const { container } = renderSelect("長野県");

    expect(container.querySelector('select[name="region"]')).toHaveValue(
      "長野県",
    );
    expect(screen.getByRole("button", { name: /長野県/ })).toBeInTheDocument();
  });

  it("トリガーはフォームを送信しない", () => {
    renderSelect();

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("クリックすると選択肢が開く", async () => {
    const user = userEvent.setup();
    renderSelect();

    await user.click(screen.getByRole("button"));

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    for (const option of OPTIONS) {
      expect(
        screen.getByRole("option", { name: option.label }),
      ).toBeInTheDocument();
    }
  });

  it("選ぶとネイティブselectの値が変わる", async () => {
    const user = userEvent.setup();
    const { container } = renderSelect();

    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("option", { name: "東京都" }));

    expect(container.querySelector('select[name="region"]')).toHaveValue(
      "東京都",
    );
  });

  it("選ぶとトリガーの表示が変わる", async () => {
    const user = userEvent.setup();
    renderSelect();

    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("option", { name: "東京都" }));

    expect(screen.getByRole("button", { name: /東京都/ })).toBeInTheDocument();
  });

  it("キーボードでも開いて選択できる", async () => {
    const user = userEvent.setup();
    const { container } = renderSelect();

    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(container.querySelector('select[name="region"]')).toHaveValue(
      "長野県",
    );
  });
  it("説明文を渡せる", () => {
    render(
      <AppSelect
        name="region"
        label="地域"
        description="未選択の場合は絞り込みません"
        options={OPTIONS}
        defaultSelectedKey="any"
      />,
    );

    expect(
      screen.getByText("未選択の場合は絞り込みません"),
    ).toBeInTheDocument();
  });
});
