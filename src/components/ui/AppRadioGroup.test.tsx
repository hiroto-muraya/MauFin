import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  AppRadioGroup,
  type AppRadioOption,
} from "@/components/ui/AppRadioGroup";

const OPTIONS: AppRadioOption[] = [
  { value: "any", label: "指定なし" },
  { value: "true", label: "日帰り可" },
  { value: "false", label: "日帰り不可" },
];

function renderRadioGroup(defaultValue = "true") {
  return render(
    <AppRadioGroup
      name="day_trip"
      label="日帰り可否"
      options={OPTIONS}
      defaultValue={defaultValue}
    />,
  );
}

describe("AppRadioGroup", () => {
  it("ラベルと選択肢を表示する", () => {
    renderRadioGroup();

    expect(
      screen.getByRole("radiogroup", { name: "日帰り可否" }),
    ).toBeInTheDocument();
    for (const option of OPTIONS) {
      expect(
        screen.getByRole("radio", { name: option.label }),
      ).toBeInTheDocument();
    }
  });

  it("フォーム送信用のname属性を各入力へ渡す", () => {
    const { container } = renderRadioGroup();

    expect(container.querySelectorAll('input[name="day_trip"]')).toHaveLength(
      OPTIONS.length,
    );
  });

  it("初期値が選択されている", () => {
    renderRadioGroup("true");

    expect(screen.getByRole("radio", { name: "日帰り可" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "指定なし" })).not.toBeChecked();
  });

  it("初期値を「指定なし」にもできる", () => {
    renderRadioGroup("any");

    expect(screen.getByRole("radio", { name: "指定なし" })).toBeChecked();
  });

  it("選ぶと選択が移る", async () => {
    const user = userEvent.setup();
    renderRadioGroup("true");

    await user.click(screen.getByRole("radio", { name: "日帰り不可" }));

    expect(screen.getByRole("radio", { name: "日帰り不可" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "日帰り可" })).not.toBeChecked();
  });

  it("同時に複数は選べない", async () => {
    const user = userEvent.setup();
    const { container } = renderRadioGroup("true");

    await user.click(screen.getByRole("radio", { name: "指定なし" }));

    const checked = container.querySelectorAll(
      'input[name="day_trip"]:checked',
    );
    expect(checked).toHaveLength(1);
  });
});
