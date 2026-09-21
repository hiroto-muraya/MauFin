import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClimbPlanMountainSummary } from "@/components/plans/ClimbPlanMountainSummary";
import { mountainDetailPath } from "@/config/navigation";
import { MOUNTAIN_UNREGISTERED_TEXT } from "@/lib/mountains/messages";
import { createMountain } from "@/test/fixtures/mountains";

describe("ClimbPlanMountainSummary", () => {
  it("引き継いだ山を表示する（仕様書7-1の「登る山」）", () => {
    render(<ClimbPlanMountainSummary mountain={createMountain()} />);

    expect(screen.getByText("高尾山")).toBeInTheDocument();
    expect(screen.getByText("東京都")).toBeInTheDocument();
    expect(screen.getByText("599m")).toBeInTheDocument();
    expect(screen.getByText("初級")).toBeInTheDocument();
    expect(screen.getByText("日帰り可")).toBeInTheDocument();
  });

  // 登る山は詳細画面から引き継ぐため、この画面では選び直せない。
  it("山を選び直す入力は持たない", () => {
    render(<ClimbPlanMountainSummary mountain={createMountain()} />);

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("山詳細画面へ戻れる", () => {
    render(<ClimbPlanMountainSummary mountain={createMountain({ id: 8 })} />);

    expect(
      screen.getByRole("link", { name: "山の詳細を見る" }),
    ).toHaveAttribute("href", mountainDetailPath(8));
  });

  it("ルートが未登録でも項目を残す", () => {
    render(
      <ClimbPlanMountainSummary
        mountain={createMountain({ route_text: null })}
      />,
    );

    expect(screen.getByText("登録済みのルート")).toBeInTheDocument();
    expect(screen.getByText(MOUNTAIN_UNREGISTERED_TEXT)).toBeInTheDocument();
  });
});
