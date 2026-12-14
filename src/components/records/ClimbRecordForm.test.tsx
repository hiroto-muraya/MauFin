import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { myPageTabPath } from "@/config/navigation";
import { RECORD_FIELD } from "@/lib/records/formState";
import {
  CLIMB_RECORD_FIELD_MESSAGES,
  CLIMB_RECORD_MESSAGES,
  CLIMB_RECORD_PHOTO_MESSAGES,
} from "@/lib/records/messages";
import type { ClimbRecord } from "@/lib/records/types";

const { createClimbRecord, processPhotos } = vi.hoisted(() => ({
  createClimbRecord: vi.fn(),
  processPhotos: vi.fn(),
}));

// APIとの通信だけを差し替える。入力の検証と送る内容の組み立ては実物を通す。
vi.mock("@/lib/records/client", () => ({ createClimbRecord }));
// 写真の変換と縮小はブラウザの画像処理(canvasなど)が要るため、jsdomでは動かせない。
// 手順そのものは photoProcessing.test.ts で確かめ、ここでは画面との結び付きだけを見る。
vi.mock("@/lib/records/photoProcessing", () => ({ processPhotos }));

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
  mountain_id: 1,
  mountain_name: "高尾山",
  climbed_date: TODAY,
  weather: "晴れ",
  comment: null,
  photos: [],
};

function photo(name: string, type = "image/jpeg"): File {
  return new File(["x"], name, { type });
}

const MOUNTAINS = [
  { id: 3, name: "大山(神奈川)", region: "神奈川県" },
  { id: 1, name: "高尾山", region: "東京都" },
  { id: 2, name: "筑波山", region: "茨城県" },
];

function renderForm() {
  return render(<ClimbRecordForm today={TODAY} mountains={MOUNTAINS} />);
}

/** 県を選んでから、その県の山を選ぶ。 */
async function selectMountain(
  user: ReturnType<typeof userEvent.setup>,
  prefecture: string,
  name: string,
) {
  await user.click(screen.getByRole("button", { name: /都道府県/ }));
  await user.click(screen.getByRole("option", { name: prefecture }));
  await user.click(screen.getByRole("button", { name: /登った山/ }));
  await user.click(screen.getByRole("option", { name }));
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

/** 送信に通る最低限の入力をする。山・天候・写真は既定で選ばれていない。 */
async function fillRequired(
  user: ReturnType<typeof userEvent.setup>,
  container: HTMLElement,
) {
  await selectMountain(user, "東京都", "高尾山");
  await user.click(screen.getByRole("radio", { name: "晴れ" }));
  await user.upload(fileInput(container), photo("summit.jpg"));
}

beforeEach(() => {
  vi.clearAllMocks();
  createClimbRecord.mockResolvedValue({ ok: true, record: CREATED_RECORD });
  // 既定では、渡されたファイルをそのまま変換済みとして返す。
  processPhotos.mockImplementation(async (files: readonly File[]) => ({
    photos: [...files],
    failedNames: [],
  }));
  // jsdomは表示用のURLを作れないため、縮小表示の分だけ差し替える。
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("ClimbRecordForm", () => {
  it("仕様書9-1の入力項目を出す", () => {
    renderForm();

    expect(screen.getByText("登った山")).toBeInTheDocument();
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
      RECORD_FIELD.mountainId,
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

  it("県を選ぶまで、山は選べない", () => {
    renderForm();

    expect(screen.getByRole("button", { name: /登った山/ })).toBeDisabled();
  });

  it("県を選ぶと、その県の山だけが選べる", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /都道府県/ }));
    await user.click(screen.getByRole("option", { name: "神奈川県" }));
    await user.click(screen.getByRole("button", { name: /登った山/ }));

    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["大山(神奈川)"]);
  });

  it("県は山のある県だけを、都道府県の並び順で出す", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /都道府県/ }));

    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["茨城県", "東京都", "神奈川県"]);
  });

  it("県を変えたら、選んでいた山は選び直しになる", async () => {
    const user = userEvent.setup();
    renderForm();

    await selectMountain(user, "東京都", "高尾山");
    await user.click(screen.getByRole("button", { name: /都道府県/ }));
    await user.click(screen.getByRole("option", { name: "茨城県" }));

    expect(
      screen.getByRole("button", { name: /登った山/ }),
    ).not.toHaveTextContent("高尾山");
  });

  it("山を選ばずに送ると、APIを呼ばずに止める", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.click(screen.getByRole("radio", { name: "晴れ" }));
    await user.upload(fileInput(container), photo("summit.jpg"));
    await user.click(submitButton());

    // 必須の項目はブラウザの検証が先に止める。文言は検証の規則(validation.test.ts)で確かめる。
    expect(createClimbRecord).not.toHaveBeenCalled();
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
    expect(input).toHaveAttribute("accept", "image/*,.heic,.heif");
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

  it("写真の枚数の上限を案内する", () => {
    renderForm();

    expect(
      screen.getByText(CLIMB_RECORD_PHOTO_MESSAGES.hint),
    ).toBeInTheDocument();
  });

  it("選んだ写真は変換・縮小したものを一覧に加え、元のファイルは使わない", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();
    processPhotos.mockResolvedValue({
      photos: [photo("yama.jpg")],
      failedNames: [],
    });

    await user.upload(fileInput(container), photo("yama.heic", "image/heic"));

    expect(await screen.findByText("yama.jpg")).toBeInTheDocument();
    expect(screen.queryByText("yama.heic")).not.toBeInTheDocument();
    expect(processPhotos).toHaveBeenCalledWith([
      expect.objectContaining({ name: "yama.heic" }),
    ]);
  });

  it("MIMEタイプが空のHEICも写真として受け付ける", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.upload(fileInput(container), photo("yama.heic", ""));

    expect(await screen.findByText("yama.heic")).toBeInTheDocument();
  });

  it("画像でないファイルは変換にも回さず、加えない", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = renderForm();

    await user.upload(
      fileInput(container),
      photo("memo.pdf", "application/pdf"),
    );

    expect(processPhotos).not.toHaveBeenCalled();
    expect(screen.queryByText("memo.pdf")).not.toBeInTheDocument();
  });

  it("変換できなかった写真は加えず、名前を挙げて知らせる", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();
    processPhotos.mockResolvedValue({
      photos: [photo("ok.jpg")],
      failedNames: ["broken.heic"],
    });

    await user.upload(fileInput(container), [
      photo("ok.heic", "image/heic"),
      photo("broken.heic", "image/heic"),
    ]);

    expect(await screen.findByText("ok.jpg")).toBeInTheDocument();
    expect(
      screen.getByText(CLIMB_RECORD_PHOTO_MESSAGES.failed(["broken.heic"])),
    ).toBeInTheDocument();
  });

  it("上限の3枚を超える分は変換にも回さず、加えなかったことを知らせる", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.upload(fileInput(container), [
      photo("a.jpg"),
      photo("b.jpg"),
      photo("c.jpg"),
      photo("d.jpg"),
      photo("e.jpg"),
    ]);

    expect(await screen.findByText("3枚選択中")).toBeInTheDocument();
    expect(screen.queryByText("d.jpg")).not.toBeInTheDocument();
    expect(processPhotos).toHaveBeenCalledWith([
      expect.objectContaining({ name: "a.jpg" }),
      expect.objectContaining({ name: "b.jpg" }),
      expect.objectContaining({ name: "c.jpg" }),
    ]);
    expect(
      screen.getByText(CLIMB_RECORD_PHOTO_MESSAGES.skipped(2)),
    ).toBeInTheDocument();
  });

  it("3枚そろったら、写真を追加するボタンを使えなくする", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.upload(fileInput(container), [
      photo("a.jpg"),
      photo("b.jpg"),
      photo("c.jpg"),
    ]);

    expect(
      await screen.findByRole("button", { name: "写真を追加" }),
    ).toBeDisabled();
  });

  it("変換している間は、その旨を出して、写真の取り除きと追加を止める", async () => {
    const user = userEvent.setup();
    const { container } = renderForm();
    let finish: (value: { photos: File[]; failedNames: string[] }) => void =
      () => {};
    processPhotos.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );

    await user.upload(fileInput(container), photo("a.heic", "image/heic"));

    expect(
      await screen.findByText(CLIMB_RECORD_PHOTO_MESSAGES.processing),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "写真を選ぶ" })).toBeDisabled();

    finish({ photos: [photo("a.jpg")], failedNames: [] });

    expect(await screen.findByText("a.jpg")).toBeInTheDocument();
    expect(
      screen.queryByText(CLIMB_RECORD_PHOTO_MESSAGES.processing),
    ).not.toBeInTheDocument();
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

    await selectMountain(user, "東京都", "高尾山");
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

    await user.type(screen.getByLabelText("コメント"), "紅葉がきれい");
    await fillRequired(user, container);
    await user.click(submitButton());

    await waitFor(() => {
      expect(createClimbRecord).toHaveBeenCalledWith({
        mountain_id: 1,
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
    expect(screen.getByRole("button", { name: /登った山/ })).toBeDisabled();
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

    await fillRequired(user, container);
    await user.click(submitButton());

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        CLIMB_RECORD_MESSAGES.unavailable,
      );
    });
    expect(screen.getByRole("button", { name: /都道府県/ })).toHaveTextContent(
      "東京都",
    );
    expect(screen.getByRole("button", { name: /登った山/ })).toHaveTextContent(
      "高尾山",
    );
    expect(screen.getByRole("radio", { name: "晴れ" })).toBeChecked();
    expect(screen.getByText("summit.jpg")).toBeInTheDocument();
  });
});
