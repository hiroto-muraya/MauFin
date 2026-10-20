import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { myPageTabPath } from "@/config/navigation";
import { RECORD_FIELD } from "@/lib/records/formState";
import {
  CLIMB_RECORD_FIELD_MESSAGES,
  CLIMB_RECORD_MESSAGES,
} from "@/lib/records/messages";
import type { ClimbRecord } from "@/lib/records/types";

const { createClimbRecord } = vi.hoisted(() => ({
  createClimbRecord: vi.fn(),
}));

// APIとの通信だけを差し替える。入力の検証と送る内容の組み立ては実物を通す。
vi.mock("@/lib/records/client", () => ({ createClimbRecord }));

const { ClimbRecordForm } = await import(
  "@/components/records/ClimbRecordForm"
);

/**
 * 画面に渡す当日。登山日の上限と初期値になる。
 * 送信時の検証は実際の当日と比べるため、それより未来にならない過去の日付にする。
 */
const TODAY = "2020-08-01";

const CREATED_RECORD: ClimbRecord = {
  id: 1,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_name: null,
  climbed_date: TODAY,
  weather: "晴れ",
  comment: null,
  photos: [],
};

function photo(name: string, type = "image/jpeg"): File {
  return new File(["x"], name, { type });
}

function renderForm() {
  return render(<ClimbRecordForm today={TODAY} />);
}

function submitButton() {
  return screen.getByRole("button", { name: "登山記録を登録" });
}

/** FileTriggerが内部に持つ、画面には見えないファイルの入力欄。 */
function fileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (input === null) {
    throw new Error("ファイルの入力欄が無い");
  }
  return input;
}

/** 送信に通る最低限の入力をする。天候と写真は既定で選ばれていない。 */
async function fillRequired(
  user: ReturnType<typeof userEvent.setup>,
  container: HTMLElement,
) {
  await user.click(screen.getByRole("radio", { name: "晴れ" }));
  await user.upload(fileInput(container), photo("summit.jpg"));
}

beforeEach(() => {
  vi.clearAllMocks();
  createClimbRecord.mockResolvedValue({ ok: true, record: CREATED_RECORD });
  // jsdomは表示用のURLを作れないため、縮小表示の分だけ差し替える。
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("ClimbRecordForm", () => {
  it("仕様書9-1の入力項目を出す", () => {
    renderForm();

    expect(screen.getByLabelText("登った山")).toBeInTheDocument();
    expect(screen.getByLabelText(/登山日/)).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "天候" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /写真/ })).toBeInTheDocument();
    expect(screen.getByLabelText("コメント")).toBeInTheDocument();
  });

  it("APIのキーと一致するname属性を持つ", () => {
    const { container } = renderForm();

    for (const field of [
      RECORD_FIELD.mountainName,
      RECORD_FIELD.climbedDate,
      RECORD_FIELD.weather,
      RECORD_FIELD.comment,
    ]) {
      expect(
        container.querySelector(`[name="${field}"]`),
        `${field} が無い`,
      ).not.toBeNull();
    }
  });

  it("登山日の初期値は当日で、未来の日付は選べない", () => {
    renderForm();

    const climbedDate = screen.getByLabelText(/登山日/);
    expect(climbedDate).toHaveValue(TODAY);
    expect(climbedDate).toHaveAttribute("type", "date");
    expect(climbedDate).toHaveAttribute("max", TODAY);
  });

  it("天候は晴れ・曇り・雨・雪から選び、既定では選ばれていない", () => {
    renderForm();

    for (const name of ["晴れ", "曇り", "雨", "雪"]) {
      expect(screen.getByRole("radio", { name })).not.toBeChecked();
    }
  });

  it("写真は画像に絞って複数枚選べる", () => {
    const { container } = renderForm();

    const input = fileInput(container);
    expect(input).toHaveAttribute("accept", "image/*");
    expect(input).toHaveAttribute("multiple");
  });

  it("選んだ写真を一覧にし、選び直すと追加される", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.upload(fileInput(container), [photo("a.jpg"), photo("b.jpg")]);
    await user.upload(fileInput(container), photo("c.jpg"));

    for (const name of ["a.jpg", "b.jpg", "c.jpg"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByText("3枚選択中")).toBeInTheDocument();
  });

  it("選んだ写真を1枚ずつ取り除ける", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.upload(fileInput(container), [photo("a.jpg"), photo("b.jpg")]);
    await user.click(screen.getByRole("button", { name: "a.jpgを取り除く" }));

    expect(screen.queryByText("a.jpg")).not.toBeInTheDocument();
    expect(screen.getByText("b.jpg")).toBeInTheDocument();
  });

  it("写真を選ばずに送ると、APIを呼ばずに写真の欄にエラーを出す", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("radio", { name: "晴れ" }));
    await user.click(submitButton());

    expect(
      await screen.findByText(CLIMB_RECORD_FIELD_MESSAGES.photosRequired),
    ).toBeInTheDocument();
    expect(createClimbRecord).not.toHaveBeenCalled();
  });

  it("入力した内容と写真をAPIへ渡す", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.type(screen.getByLabelText("登った山"), "高尾山");
    await user.type(screen.getByLabelText("コメント"), "紅葉がきれい");
    await fillRequired(user, container);
    await user.click(submitButton());

    await waitFor(() => {
      expect(createClimbRecord).toHaveBeenCalledWith({
        mountain_name: "高尾山",
        climbed_date: TODAY,
        weather: "晴れ",
        comment: "紅葉がきれい",
        photos: [expect.objectContaining({ name: "summit.jpg" })],
      });
    });
  });

  it("登録できたら完了を知らせ、入力と写真を空に戻す（画面は遷移しない）", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.type(screen.getByLabelText("登った山"), "高尾山");
    await fillRequired(user, container);
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        CLIMB_RECORD_MESSAGES.created,
      );
    });
    expect(
      screen.getByRole("link", { name: "登山記録一覧を見る" }),
    ).toHaveAttribute("href", myPageTabPath("records"));
    expect(screen.getByLabelText("登った山")).toHaveValue("");
    expect(screen.getByRole("radio", { name: "晴れ" })).not.toBeChecked();
    expect(screen.queryByText("summit.jpg")).not.toBeInTheDocument();
  });

  it("登録に失敗したらエラーを出し、入力と写真を残す", async () => {
    createClimbRecord.mockResolvedValue({
      ok: false,
      message: CLIMB_RECORD_MESSAGES.unavailable,
    });
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.type(screen.getByLabelText("登った山"), "高尾山");
    await fillRequired(user, container);
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        CLIMB_RECORD_MESSAGES.unavailable,
      );
    });
    expect(screen.getByLabelText("登った山")).toHaveValue("高尾山");
    expect(screen.getByRole("radio", { name: "晴れ" })).toBeChecked();
    expect(screen.getByText("summit.jpg")).toBeInTheDocument();
  });
});
