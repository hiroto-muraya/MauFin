import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { PREFECTURES, UNSPECIFIED_VALUE } from "@/config/mountains";
import { APP_ROUTES } from "@/config/navigation";
import { SEARCH_FIELD, type SearchFormValues } from "@/lib/mountains/criteria";

type MockFormProps = {
  action: string;
  className?: string;
  children: ReactNode;
};

// next/form はApp Routerのルーターを必要とする。
// ここで検証したいのは送信先と入力項目の構成なので、素のformに置き換える。
vi.mock("next/form", () => ({
  default: ({ action, className, children }: MockFormProps) => (
    <form action={action} className={className}>
      {children}
    </form>
  ),
}));

const { MountainSearchForm } = await import(
  "@/components/forms/MountainSearchForm"
);

const DEFAULT_VALUES: SearchFormValues = {
  region: UNSPECIFIED_VALUE,
  difficulty: UNSPECIFIED_VALUE,
  elevation: UNSPECIFIED_VALUE,
  dayTrip: "true",
  sort: "name",
};

function renderForm(values: Partial<SearchFormValues> = {}) {
  return render(
    <MountainSearchForm values={{ ...DEFAULT_VALUES, ...values }} />,
  );
}

describe("MountainSearchForm", () => {
  it("一覧画面へGETで送信する", () => {
    const { container } = renderForm();

    expect(container.querySelector("form")).toHaveAttribute(
      "action",
      APP_ROUTES.searchResults,
    );
  });

  it("仕様書4-1の入力項目を出す", () => {
    renderForm();

    expect(screen.getByText("地域")).toBeInTheDocument();
    expect(screen.getByText("難易度")).toBeInTheDocument();
    expect(screen.getByText("標高")).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "日帰り可否" }),
    ).toBeInTheDocument();
  });

  it("登山予定日は出さない", () => {
    // 絞り込みに使える情報がDBに無いため実装しない（仕様書12章）。
    renderForm();

    expect(screen.queryByText(/登山予定日/)).not.toBeInTheDocument();
  });

  it("APIのパラメータ名と一致するname属性を持つ", () => {
    const { container } = renderForm();

    for (const field of [
      SEARCH_FIELD.region,
      SEARCH_FIELD.difficulty,
      SEARCH_FIELD.elevation,
    ]) {
      expect(container.querySelector(`select[name="${field}"]`)).not.toBeNull();
    }
    expect(
      container.querySelector(`input[name="${SEARCH_FIELD.dayTrip}"]`),
    ).not.toBeNull();
  });

  it("地域は47都道府県と「指定なし」から選べる", () => {
    const { container } = renderForm();

    // react-aria が値の無いプレースホルダのoptionを1つ足すため、値のあるものだけ見る。
    const values = [
      ...container.querySelectorAll(
        `select[name="${SEARCH_FIELD.region}"] option`,
      ),
    ]
      .map((option) => option.getAttribute("value"))
      .filter((value): value is string => value !== null && value !== "");

    expect(values).toContain(UNSPECIFIED_VALUE);
    for (const prefecture of PREFECTURES) {
      expect(values).toContain(prefecture);
    }
    expect(values).toHaveLength(PREFECTURES.length + 1);
  });

  it("一覧で選んだ並び順を引き継ぐための隠し項目を持つ", () => {
    const { container } = renderForm({ sort: "elevation" });

    const sortInput = container.querySelector(
      `input[name="${SEARCH_FIELD.sort}"]`,
    );
    expect(sortInput).toHaveAttribute("type", "hidden");
    expect(sortInput).toHaveValue("elevation");
  });

  it("初期状態では日帰り可が選ばれている", () => {
    renderForm();

    expect(screen.getByRole("radio", { name: "日帰り可" })).toBeChecked();
  });

  it("引き継いだ条件を復元する", () => {
    const { container } = renderForm({
      region: "長野県",
      difficulty: "上級",
      elevation: "over2000",
      dayTrip: "false",
    });

    expect(
      container.querySelector(`select[name="${SEARCH_FIELD.region}"]`),
    ).toHaveValue("長野県");
    expect(
      container.querySelector(`select[name="${SEARCH_FIELD.difficulty}"]`),
    ).toHaveValue("上級");
    expect(
      container.querySelector(`select[name="${SEARCH_FIELD.elevation}"]`),
    ).toHaveValue("over2000");
    expect(screen.getByRole("radio", { name: "日帰り不可" })).toBeChecked();
  });

  it("「指定なし」を選んだ状態も復元する", () => {
    renderForm({ dayTrip: UNSPECIFIED_VALUE });

    expect(screen.getByRole("radio", { name: "指定なし" })).toBeChecked();
  });

  it("検索ボタンで送信する", () => {
    renderForm();

    expect(screen.getByRole("button", { name: "検索" })).toHaveAttribute(
      "type",
      "submit",
    );
  });
});
