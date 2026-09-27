import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClimbPlanList } from "@/components/plans/ClimbPlanList";
import { planDocumentPath } from "@/config/navigation";
import { CLIMB_PLAN_LIST_MESSAGES } from "@/lib/plans/messages";
import { PLAN_FIXTURE } from "@/test/fixtures/plans";

describe("ClimbPlanList", () => {
  it("計画ごとに山名・登山日・予定時刻を出す", () => {
    render(
      <ClimbPlanList
        result={{ ok: true, plans: [{ ...PLAN_FIXTURE, hasDocument: false }] }}
      />,
    );

    const item = screen.getByRole("article", { name: "高尾山" });
    expect(item).toHaveTextContent("2099年8月1日");
    expect(item).toHaveTextContent("1号路");
    expect(item).toHaveTextContent("10:30");
    expect(item).toHaveTextContent("指定なし");
  });

  it("計画書が未作成なら作成、作成済みなら開く導線を出す", () => {
    const other = { ...PLAN_FIXTURE, id: 8, mountains: { name: "丹沢山" } };
    render(
      <ClimbPlanList
        result={{
          ok: true,
          plans: [
            { ...PLAN_FIXTURE, hasDocument: false },
            { ...other, hasDocument: true },
          ],
        }}
      />,
    );

    expect(
      within(screen.getByRole("article", { name: "高尾山" })).getByRole(
        "link",
        { name: "登山計画書を作成" },
      ),
    ).toHaveAttribute("href", planDocumentPath(PLAN_FIXTURE.id));
    expect(
      within(screen.getByRole("article", { name: "丹沢山" })).getByRole(
        "link",
        { name: "登山計画書を開く" },
      ),
    ).toHaveAttribute("href", planDocumentPath(other.id));
  });

  it("計画が無ければ作り方を案内する", () => {
    render(<ClimbPlanList result={{ ok: true, plans: [] }} />);

    expect(
      screen.getByText(CLIMB_PLAN_LIST_MESSAGES.empty),
    ).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("取得に失敗したらエラーとして出す", () => {
    render(
      <ClimbPlanList
        result={{ ok: false, message: CLIMB_PLAN_LIST_MESSAGES.unavailable }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      CLIMB_PLAN_LIST_MESSAGES.unavailable,
    );
  });
});
