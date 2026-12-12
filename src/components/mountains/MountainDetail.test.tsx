import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MountainDetail } from "@/components/mountains/MountainDetail";
import { PLAN_MOUNTAIN_PARAM } from "@/config/navigation";
import { MOUNTAIN_UNREGISTERED_TEXT } from "@/lib/mountains/messages";
import { createMountain } from "@/test/fixtures/mountains";

describe("MountainDetail", () => {
  it("仕様書6-1の表示項目を出す", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({
          name: "燕岳",
          region: "長野県",
          elevation_m: 2763,
          difficulty: "中級",
          standard_time_min: 600,
          access_text: "電車+バス+徒歩(中房温泉から登山口)",
          day_trip_flag: false,
          description: "北アルプス三大美人の山。",
          route_text: "合戦尾根(北アルプス三大急登)",
        })}
      />,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("燕岳");
    expect(screen.getByText("長野県")).toBeInTheDocument();
    expect(screen.getByText("2763m")).toBeInTheDocument();
    expect(screen.getByText("中級")).toBeInTheDocument();
    expect(screen.getByText("約10時間")).toBeInTheDocument();
    expect(
      screen.getByText("電車+バス+徒歩(中房温泉から登山口)"),
    ).toBeInTheDocument();
    expect(screen.getByText("日帰り不可")).toBeInTheDocument();
    expect(screen.getByText("北アルプス三大美人の山。")).toBeInTheDocument();
    expect(
      screen.getByText("合戦尾根(北アルプス三大急登)"),
    ).toBeInTheDocument();
  });

  it("地図はリンクにし、別のタブで開くことを伝える", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({
          map_link: "https://maps.example.com/takao",
        })}
      />,
    );

    const link = screen.getByRole("link", { name: /地図を開く/ });
    expect(link).toHaveAttribute("href", "https://maps.example.com/takao");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText("（新しいタブで開く）")).toBeInTheDocument();
  });

  // map_link と image_url は自由入力の列なので、http(s)以外が入っていても流し込まない。
  it("http(s)でない地図のURLはリンクにしない", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({ map_link: "javascript:alert(1)" })}
      />,
    );

    expect(
      screen.queryByRole("link", { name: /地図を開く/ }),
    ).not.toBeInTheDocument();
  });

  it("未登録の項目でも行そのものは残す", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({
          image_url: null,
          map_link: null,
          description: null,
          route_text: null,
        })}
      />,
    );

    expect(screen.getByText("概要")).toBeInTheDocument();
    expect(screen.getByText("登山ルート")).toBeInTheDocument();
    expect(screen.getByText("地図")).toBeInTheDocument();
    expect(screen.getAllByText(MOUNTAIN_UNREGISTERED_TEXT)).toHaveLength(3);
  });

  it("難易度の★は装飾として扱い、段階名は行が読み上げる", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({ difficulty: "上級" })}
      />,
    );

    expect(screen.getByText("★★★")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("難易度")).toBeInTheDocument();
    expect(screen.getByText("上級")).toBeInTheDocument();
  });

  it("想定外の難易度でも表示が壊れない", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({ difficulty: "初心者" })}
      />,
    );

    expect(screen.getByText("☆☆☆")).toBeInTheDocument();
    expect(screen.getByText("初心者")).toBeInTheDocument();
  });

  it("登山計画画面へこの山を引き継ぐ導線を持つ", () => {
    render(
      <MountainDetail
        isCandidate={false}
        mountain={createMountain({ id: 8 })}
      />,
    );

    expect(
      screen.getByRole("link", { name: "登山計画を作成" }),
    ).toHaveAttribute("href", `/plans?${PLAN_MOUNTAIN_PARAM}=8`);
  });

  it("登山候補に追加するボタンを持つ", () => {
    render(<MountainDetail isCandidate={false} mountain={createMountain()} />);

    expect(
      screen.getByRole("button", { name: "登山候補に追加" }),
    ).toBeInTheDocument();
  });

  it("追加済みの山では追加ボタンの代わりに追加済みと伝える", () => {
    render(<MountainDetail isCandidate mountain={createMountain()} />);

    expect(
      screen.queryByRole("button", { name: "登山候補に追加" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("登山候補に追加済みです")).toBeInTheDocument();
  });
});
