import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { myPageTabPath } from "@/config/navigation";
import { MOUNTAIN_CANDIDATE_ADD_MESSAGES } from "@/lib/candidates/messages";

const { addMountainCandidate } = vi.hoisted(() => ({
  addMountainCandidate: vi.fn(),
}));

// APIとの通信だけを差し替える。表示の切り替えは実物を通す。
vi.mock("@/lib/candidates/client", () => ({ addMountainCandidate }));

const { MountainCandidateButton } = await import(
  "@/components/mountains/MountainCandidateButton"
);

beforeEach(() => {
  addMountainCandidate.mockReset();
});

describe("MountainCandidateButton", () => {
  it("未追加の山には追加ボタンを出す", () => {
    render(
      <MountainCandidateButton
        mountainId={8}
        mountainName="槍ヶ岳"
        initialAdded={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "登山候補に追加" }),
    ).toBeInTheDocument();
  });

  it("追加済みの山にはボタンを出さず、マイページの候補一覧へ案内する", () => {
    render(
      <MountainCandidateButton
        mountainId={8}
        mountainName="槍ヶ岳"
        initialAdded
      />,
    );

    expect(
      screen.queryByRole("button", { name: "登山候補に追加" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("登山候補に追加済みです")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "マイページで見る" }),
    ).toHaveAttribute("href", myPageTabPath("candidates"));
  });

  it("追加できたら通知し、追加済みの表示へ切り替える", async () => {
    addMountainCandidate.mockResolvedValue({ ok: true });
    const user = userEvent.setup();

    render(
      <MountainCandidateButton
        mountainId={8}
        mountainName="槍ヶ岳"
        initialAdded={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "登山候補に追加" }));

    expect(addMountainCandidate).toHaveBeenCalledWith(8);
    expect(await screen.findByRole("status")).toHaveTextContent(
      MOUNTAIN_CANDIDATE_ADD_MESSAGES.added("槍ヶ岳"),
    );
    expect(
      screen.queryByRole("button", { name: "登山候補に追加" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "マイページで見る" }),
    ).toBeInTheDocument();
  });

  it("追加している間はボタンを押せない", async () => {
    addMountainCandidate.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();

    render(
      <MountainCandidateButton
        mountainId={8}
        mountainName="槍ヶ岳"
        initialAdded={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "登山候補に追加" }));

    expect(
      screen.getByRole("button", { name: "追加しています…" }),
    ).toBeDisabled();
  });

  it("失敗したらエラーを出し、もう一度押せるようにする", async () => {
    addMountainCandidate.mockResolvedValue({
      ok: false,
      message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.unavailable,
    });
    const user = userEvent.setup();

    render(
      <MountainCandidateButton
        mountainId={8}
        mountainName="槍ヶ岳"
        initialAdded={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "登山候補に追加" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      MOUNTAIN_CANDIDATE_ADD_MESSAGES.unavailable,
    );
    expect(
      screen.getByRole("button", { name: "登山候補に追加" }),
    ).toBeEnabled();
  });
});
