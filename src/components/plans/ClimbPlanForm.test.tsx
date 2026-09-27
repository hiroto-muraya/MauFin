import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDocumentPath } from "@/config/navigation";
import { PLAN_FIELD } from "@/lib/plans/formState";
import { CLIMB_PLAN_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlan } from "@/lib/plans/types";

const { createClimbPlan } = vi.hoisted(() => ({ createClimbPlan: vi.fn() }));

// APIとの通信だけを差し替える。入力の検証と本文の組み立ては実物を通す。
vi.mock("@/lib/plans/client", () => ({ createClimbPlan }));

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const { ClimbPlanForm } = await import("@/components/plans/ClimbPlanForm");

const TODAY = "2099-08-01";

const CREATED_PLAN: ClimbPlan = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_id: 1,
  planned_date: TODAY,
  route_text: "未定",
  accommodation_flag: false,
  accommodation_place: null,
  members: null,
  summit_time: "09:00",
  descent_time: "09:00",
  gear_text: null,
};

function renderForm() {
  return render(<ClimbPlanForm mountainId={1} today={TODAY} />);
}

function submitButton() {
  return screen.getByRole("button", { name: "登山計画を登録" });
}

beforeEach(() => {
  vi.clearAllMocks();
  createClimbPlan.mockResolvedValue({ ok: true, plan: CREATED_PLAN });
});

describe("ClimbPlanForm", () => {
  it("仕様書7-1の入力項目を出す", () => {
    renderForm();

    expect(screen.getByLabelText(/登山日時/)).toBeInTheDocument();
    expect(screen.getByLabelText("登山ルート")).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "宿泊" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("メンバー")).toBeInTheDocument();
    expect(screen.getByText("登頂予定時刻")).toBeInTheDocument();
    expect(screen.getByText("下山予定時刻")).toBeInTheDocument();
    expect(screen.getByLabelText("持ち物（ギア等）")).toBeInTheDocument();
  });

  it("APIの本文のキーと一致するname属性を持つ", () => {
    const { container } = renderForm();

    for (const field of [
      PLAN_FIELD.plannedDate,
      PLAN_FIELD.routeText,
      PLAN_FIELD.members,
      PLAN_FIELD.gearText,
    ]) {
      expect(
        container.querySelector(`[name="${field}"]`),
        `${field} が無い`,
      ).not.toBeNull();
    }
    for (const field of [PLAN_FIELD.summitTime, PLAN_FIELD.descentTime]) {
      expect(container.querySelector(`select[name="${field}"]`)).not.toBeNull();
    }
    expect(
      container.querySelector(`input[name="${PLAN_FIELD.accommodationFlag}"]`),
    ).not.toBeNull();
  });

  it("登山日時の初期値は操作日で、過去日は選べない（仕様書7-1）", () => {
    renderForm();

    const plannedDate = screen.getByLabelText(/登山日時/);
    expect(plannedDate).toHaveValue(TODAY);
    expect(plannedDate).toHaveAttribute("type", "date");
    expect(plannedDate).toHaveAttribute("min", TODAY);
  });

  it("予定時刻の初期値は9:00", () => {
    const { container } = renderForm();

    expect(
      container.querySelector(`select[name="${PLAN_FIELD.summitTime}"]`),
    ).toHaveValue("09:00");
    expect(
      container.querySelector(`select[name="${PLAN_FIELD.descentTime}"]`),
    ).toHaveValue("09:00");
  });

  it("初期状態では宿泊しないが選ばれ、宿泊場所は出さない", () => {
    renderForm();

    expect(screen.getByRole("radio", { name: "宿泊しない" })).toBeChecked();
    expect(screen.queryByLabelText(/宿泊場所/)).not.toBeInTheDocument();
  });

  it("宿泊するを選ぶと宿泊場所が必須で現れる（仕様書7-1）", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("radio", { name: "宿泊する" }));

    const place = screen.getByLabelText(/宿泊場所/);
    expect(place).toBeInTheDocument();
    expect(place).toBeRequired();
  });

  it("登録できたら完了を知らせる（画面は遷移しない）", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        CLIMB_PLAN_MESSAGES.created,
      );
    });
    expect(createClimbPlan).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        planned_date: TODAY,
        accommodation_flag: false,
      }),
    );
  });

  it("入力した内容をAPIへ渡す", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("メンバー"), "山田太郎");
    await user.type(screen.getByLabelText("持ち物（ギア等）"), "レインウェア");
    await user.click(submitButton());

    await waitFor(() => {
      expect(createClimbPlan).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          members: "山田太郎",
          gear_text: "レインウェア",
        }),
      );
    });
  });

  it("登録に失敗したらフォームの先頭にエラーを出す", async () => {
    createClimbPlan.mockResolvedValue({
      ok: false,
      message: CLIMB_PLAN_MESSAGES.unavailable,
    });
    const user = userEvent.setup();
    renderForm();

    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        CLIMB_PLAN_MESSAGES.unavailable,
      );
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  // 計画書は登録済みの計画に紐づけて作るため、登録前の入力内容からは作れない。
  it("登録前は登山計画書の導線を出さない", () => {
    renderForm();

    expect(
      screen.queryByRole("link", { name: "登山計画書を作成" }),
    ).not.toBeInTheDocument();
  });

  it("登録できたら、同じ画面の計画一覧を読み直させる", async () => {
    const user = userEvent.setup();
    renderForm();

    expect(refresh).not.toHaveBeenCalled();
    await user.click(submitButton());

    await waitFor(() => {
      expect(refresh).toHaveBeenCalledOnce();
    });
  });

  it("登録できたら、その計画の登山計画書画面への導線を出す（仕様書7-2）", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(submitButton());

    const link = await screen.findByRole("link", { name: "登山計画書を作成" });
    expect(link).toHaveAttribute("href", planDocumentPath(CREATED_PLAN.id));
  });
});
