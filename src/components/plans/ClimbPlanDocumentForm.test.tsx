import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DOCUMENT_FIELD } from "@/lib/plans/documentFormState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import { CLIMB_PLAN_DOCUMENT_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanDocumentSource } from "@/lib/plans/types";
import {
  DOCUMENT_FIXTURE,
  SOURCE_WITH_DOCUMENT,
  SOURCE_WITHOUT_DOCUMENT,
} from "@/test/fixtures/plans";

const { saveClimbPlanDocument } = vi.hoisted(() => ({
  saveClimbPlanDocument: vi.fn(),
}));

// APIとの通信だけを差し替える。入力の検証と本文の組み立ては実物を通す。
vi.mock("@/lib/plans/client", () => ({ saveClimbPlanDocument }));

const { ClimbPlanDocumentForm } = await import(
  "@/components/plans/ClimbPlanDocumentForm"
);

function renderForm(source: ClimbPlanDocumentSource = SOURCE_WITHOUT_DOCUMENT) {
  return render(<ClimbPlanDocumentForm source={source} />);
}

function pdfButton() {
  return screen.getByRole("button", { name: "PDF保存" });
}

async function fillClimber(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/登山者の氏名/), "山田太郎");
  await user.type(screen.getByLabelText(/^連絡先/), "090-1234-5678");
  await user.type(
    screen.getByLabelText(/緊急連絡先/),
    "山田花子 090-8765-4321",
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  saveClimbPlanDocument.mockResolvedValue({
    ok: true,
    document: DOCUMENT_FIXTURE,
  });
});

describe("ClimbPlanDocumentForm", () => {
  it("計画の内容を引き継いで出す（仕様書8-1）", () => {
    const { container } = renderForm();

    expect(screen.getByLabelText(/登山日時/)).toHaveValue("2099-08-01");
    expect(screen.getByLabelText("登山ルート")).toHaveValue("1号路");
    expect(screen.getByLabelText("メンバー")).toHaveValue("山田太郎");
    expect(
      container.querySelector(`select[name="${PLAN_FIELD.summitTime}"]`),
    ).toHaveValue("10:30");
  });

  // 登録済みの計画から作るため、計画の日付が過ぎていても開ける。
  it("登山日時に下限を設けない", () => {
    renderForm();

    expect(screen.getByLabelText(/登山日時/)).not.toHaveAttribute("min");
  });

  it("登山者の情報は必須で、APIの本文のキーと一致するname属性を持つ", () => {
    const { container } = renderForm();

    expect(screen.getByLabelText(/登山者の氏名/)).toBeRequired();
    expect(screen.getByLabelText(/^連絡先/)).toBeRequired();
    expect(screen.getByLabelText(/緊急連絡先/)).toBeRequired();
    for (const field of Object.values(DOCUMENT_FIELD)) {
      expect(
        container.querySelector(`[name="${field}"]`),
        `${field} が無い`,
      ).not.toBeNull();
    }
  });

  // 印刷されるのは保存済みの計画書なので、保存前はPDFにできる内容が無い。
  it("未保存のうちはPDF保存を押せない", () => {
    renderForm();

    expect(pdfButton()).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "登山計画書を保存" }),
    ).toBeInTheDocument();
  });

  it("保存すると完了を知らせ、PDF保存を押せるようになる", async () => {
    const user = userEvent.setup();
    renderForm();

    await fillClimber(user);
    await user.click(screen.getByRole("button", { name: "登山計画書を保存" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        CLIMB_PLAN_DOCUMENT_MESSAGES.saved,
      );
    });
    expect(saveClimbPlanDocument).toHaveBeenCalledWith(
      SOURCE_WITHOUT_DOCUMENT.plan.id,
      "create",
      expect.objectContaining({
        climber_name: "山田太郎",
        contact_phone: "090-1234-5678",
        emergency_contact: "山田花子 090-8765-4321",
      }),
    );
    expect(pdfButton()).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "登山計画書を更新" }),
    ).toBeInTheDocument();
  });

  it("作成済みの計画書は内容を出し、更新として保存する", async () => {
    const user = userEvent.setup();
    renderForm(SOURCE_WITH_DOCUMENT);

    expect(screen.getByLabelText(/登山者の氏名/)).toHaveValue("山田太郎");
    expect(pdfButton()).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "登山計画書を更新" }));

    await waitFor(() => {
      expect(saveClimbPlanDocument).toHaveBeenCalledWith(
        SOURCE_WITH_DOCUMENT.plan.id,
        "update",
        expect.objectContaining({ accommodation_place: "薬王院" }),
      );
    });
  });

  it("PDF保存はブラウザの印刷を開く", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    const user = userEvent.setup();
    renderForm(SOURCE_WITH_DOCUMENT);

    await user.click(pdfButton());

    expect(print).toHaveBeenCalledOnce();
  });

  it("保存に失敗したらフォームの先頭にエラーを出す", async () => {
    saveClimbPlanDocument.mockResolvedValue({
      ok: false,
      message: CLIMB_PLAN_DOCUMENT_MESSAGES.unavailable,
    });
    const user = userEvent.setup();
    renderForm();

    await fillClimber(user);
    await user.click(screen.getByRole("button", { name: "登山計画書を保存" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        CLIMB_PLAN_DOCUMENT_MESSAGES.unavailable,
      );
    });
    expect(pdfButton()).toBeDisabled();
  });
});
