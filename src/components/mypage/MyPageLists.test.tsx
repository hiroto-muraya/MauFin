import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  APP_ROUTES,
  mountainDetailPath,
  myPageTabPath,
  planDocumentPath,
  planPathForMountain,
} from "@/config/navigation";
import {
  MY_CANDIDATE_DELETE_MESSAGES,
  MY_CANDIDATE_MESSAGES,
  MY_PLAN_MESSAGES,
  MY_RECORD_MESSAGES,
  RECORD_MOUNTAIN_NAME_EMPTY_TEXT,
} from "@/lib/mypage/messages";
import type {
  MyCandidateItem,
  MyPlanItem,
  MyRecordItem,
} from "@/lib/mypage/types";

const { fetchMyCandidates, fetchMyPlans, fetchMyRecords, deleteMyCandidate } =
  vi.hoisted(() => ({
    fetchMyCandidates: vi.fn(),
    fetchMyPlans: vi.fn(),
    fetchMyRecords: vi.fn(),
    deleteMyCandidate: vi.fn(),
  }));

// APIとの通信だけを差し替える。状態の出し分けと一覧の描画は実物を通す。
vi.mock("@/lib/mypage/client", () => ({
  fetchMyCandidates,
  fetchMyPlans,
  fetchMyRecords,
  deleteMyCandidate,
}));

const { MyPageLists } = await import("@/components/mypage/MyPageLists");

const CANDIDATES: MyCandidateItem[] = [
  {
    candidate_id: 3,
    mountain_id: 1,
    mountain_name: "高尾山",
    difficulty: "初級",
    created_at: "2026-10-15T03:00:00+00:00",
  },
  {
    candidate_id: 4,
    mountain_id: 2,
    mountain_name: "槍ヶ岳",
    difficulty: "上級",
    created_at: "2026-10-14T03:00:00+00:00",
  },
];

const PLANS: MyPlanItem[] = [
  {
    plan_id: 7,
    mountain_name: "高尾山",
    planned_date: "2026-11-01",
    has_document: false,
  },
  {
    plan_id: 8,
    mountain_name: "丹沢山",
    planned_date: "2026-11-15",
    has_document: true,
  },
];

const RECORDS: MyRecordItem[] = [
  {
    record_id: 5,
    mountain_name: "筑波山",
    climbed_date: "2026-10-12",
    weather: "晴れ",
    thumbnail_photo_url: "https://example.com/tsukuba.jpg",
  },
  {
    record_id: 6,
    mountain_name: null,
    climbed_date: "2026-09-01",
    weather: "雨",
    thumbnail_photo_url: null,
  },
];

function renderLists(initialTab: "candidates" | "plans" | "records") {
  return render(<MyPageLists initialTab={initialTab} />);
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchMyCandidates.mockResolvedValue({ ok: true, items: CANDIDATES });
  fetchMyPlans.mockResolvedValue({ ok: true, items: PLANS });
  fetchMyRecords.mockResolvedValue({ ok: true, items: RECORDS });
  deleteMyCandidate.mockResolvedValue({ ok: true });
  window.history.replaceState(null, "", APP_ROUTES.myPage);
});

describe("MyPageLists", () => {
  it("仕様書10の3つの一覧をタブで並べる", () => {
    renderLists("candidates");

    const tabs = within(
      screen.getByRole("tablist", { name: "マイページの一覧" }),
    ).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      "登山候補",
      "登山計画",
      "登山記録",
    ]);
  });

  it("指定された一覧を開いた状態で出す", () => {
    renderLists("records");

    expect(screen.getByRole("tab", { name: "登山記録" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  // タブを切り替えるたびに取り直さない。
  it("3つの一覧を開いた時点で1度ずつ取得する", async () => {
    const user = userEvent.setup();
    renderLists("candidates");

    await user.click(screen.getByRole("tab", { name: "登山計画" }));
    await user.click(screen.getByRole("tab", { name: "登山候補" }));

    expect(fetchMyCandidates).toHaveBeenCalledOnce();
    expect(fetchMyPlans).toHaveBeenCalledOnce();
    expect(fetchMyRecords).toHaveBeenCalledOnce();
  });

  it("取得が終わるまでは読み込み中と伝える", () => {
    fetchMyCandidates.mockReturnValue(new Promise(() => {}));
    renderLists("candidates");

    expect(screen.getByText("登山候補を読み込んでいます")).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("開いている一覧をURLに残す", async () => {
    const user = userEvent.setup();
    renderLists("candidates");

    await user.click(screen.getByRole("tab", { name: "登山記録" }));

    expect(`${window.location.pathname}${window.location.search}`).toBe(
      myPageTabPath("records"),
    );
  });

  it("取得に失敗したら、その一覧の中にエラーを出す", async () => {
    fetchMyCandidates.mockResolvedValue({
      ok: false,
      message: MY_CANDIDATE_MESSAGES.unavailable,
    });
    renderLists("candidates");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      MY_CANDIDATE_MESSAGES.unavailable,
    );
  });
});

describe("登山候補一覧（仕様書10-1）", () => {
  it("候補ごとに山名・難易度・追加日を出し、山詳細へ進める", async () => {
    renderLists("candidates");

    const article = await screen.findByRole("article", { name: "高尾山" });
    expect(
      within(article).getByRole("link", { name: "高尾山" }),
    ).toHaveAttribute("href", mountainDetailPath(1));
    expect(
      within(article).getByRole("img", { name: "初級" }),
    ).toHaveTextContent("★☆☆");
    expect(article).toHaveTextContent("2026年10月15日に追加");
  });

  it("候補から登る山を引き継いで登山計画画面へ進める（格上げ導線）", async () => {
    renderLists("candidates");

    const article = await screen.findByRole("article", { name: "槍ヶ岳" });
    expect(
      within(article).getByRole("link", { name: "登山計画を作成" }),
    ).toHaveAttribute("href", planPathForMountain(2));
  });

  it("候補から外すと一覧から消え、外したことを知らせる", async () => {
    const user = userEvent.setup();
    renderLists("candidates");

    await user.click(
      await screen.findByRole("button", { name: "高尾山を登山候補から外す" }),
    );

    expect(deleteMyCandidate).toHaveBeenCalledWith(3);
    await waitFor(() => {
      expect(
        screen.queryByRole("article", { name: "高尾山" }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByRole("article", { name: "槍ヶ岳" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      MY_CANDIDATE_DELETE_MESSAGES.deleted("高尾山"),
    );
  });

  it("外せなかったら一覧に残し、エラーを出す", async () => {
    deleteMyCandidate.mockResolvedValue({
      ok: false,
      message: MY_CANDIDATE_DELETE_MESSAGES.unavailable,
    });
    const user = userEvent.setup();
    renderLists("candidates");

    await user.click(
      await screen.findByRole("button", { name: "高尾山を登山候補から外す" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      MY_CANDIDATE_DELETE_MESSAGES.unavailable,
    );
    expect(screen.getByRole("article", { name: "高尾山" })).toBeInTheDocument();
  });

  it("候補が無ければ山を探す導線を出す", async () => {
    fetchMyCandidates.mockResolvedValue({ ok: true, items: [] });
    renderLists("candidates");

    expect(
      await screen.findByText(MY_CANDIDATE_MESSAGES.empty),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "山を探す" })).toHaveAttribute(
      "href",
      APP_ROUTES.search,
    );
  });
});

describe("登山計画一覧（仕様書10-2）", () => {
  it("計画書の有無で、作成と開くを言い分けて計画書画面へ進める（格上げ導線）", async () => {
    renderLists("plans");

    const draft = await screen.findByRole("article", { name: "高尾山" });
    expect(draft).toHaveTextContent("2026年11月1日");
    expect(
      within(draft).getByRole("link", { name: "登山計画書を作成" }),
    ).toHaveAttribute("href", planDocumentPath(7));

    const documented = screen.getByRole("article", { name: "丹沢山" });
    expect(
      within(documented).getByRole("link", { name: "登山計画書を開く" }),
    ).toHaveAttribute("href", planDocumentPath(8));
  });

  it("計画が無ければその旨を出す", async () => {
    fetchMyPlans.mockResolvedValue({ ok: true, items: [] });
    renderLists("plans");

    expect(await screen.findByText(MY_PLAN_MESSAGES.empty)).toBeInTheDocument();
  });
});

describe("登山記録一覧（仕様書10-3）", () => {
  it("記録ごとに山名・登山日・天候と写真を出す", async () => {
    const { container } = renderLists("records");

    const article = await screen.findByRole("article", { name: "筑波山" });
    expect(article).toHaveTextContent("2026年10月12日");
    expect(article).toHaveTextContent("晴れ");
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://example.com/tsukuba.jpg",
    );
  });

  it("山名を入力しなかった記録は、その旨を見出しにする", async () => {
    renderLists("records");

    const article = await screen.findByRole("article", {
      name: RECORD_MOUNTAIN_NAME_EMPTY_TEXT,
    });
    expect(article).toHaveTextContent("雨");
  });

  it("記録が無ければ登山記録の作成へ案内する", async () => {
    fetchMyRecords.mockResolvedValue({ ok: true, items: [] });
    renderLists("records");

    expect(
      await screen.findByText(MY_RECORD_MESSAGES.empty),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "登山記録を作成" }),
    ).toHaveAttribute("href", APP_ROUTES.newRecord);
  });
});
