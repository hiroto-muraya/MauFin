import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MountainCard } from "@/components/mountains/MountainCard";
import { mountainDetailPath } from "@/config/navigation";
import { createMountain } from "@/test/fixtures/mountains";

/** 遷移先は一覧画面が組み立てるため、ここでは既定値を置く。 */
const HREF = "/mountains/1";

describe("MountainCard", () => {
  it("仕様書5-1の表示項目を出す", () => {
    render(
      <MountainCard
        href={HREF}
        mountain={createMountain({
          name: "燕岳",
          region: "長野県",
          elevation_m: 2763,
          standard_time_min: 600,
          access_text: "電車+バス+徒歩(中房温泉から登山口)",
          difficulty: "中級",
          day_trip_flag: false,
        })}
      />,
    );

    expect(screen.getByRole("heading", { name: "燕岳" })).toBeInTheDocument();
    expect(screen.getByText(/長野県/)).toBeInTheDocument();
    expect(screen.getByText(/2763m/)).toBeInTheDocument();
    expect(screen.getByText(/約10時間/)).toBeInTheDocument();
    expect(
      screen.getByText("電車+バス+徒歩(中房温泉から登山口)"),
    ).toBeInTheDocument();
    expect(screen.getByText("日帰り不可")).toBeInTheDocument();
  });

  it("難易度を★で表す", () => {
    render(<MountainCard href={HREF} mountain={createMountain({ difficulty: "中級" })} />);

    expect(screen.getByText("★★☆")).toBeInTheDocument();
  });

  it("★だけでは伝わらないため読み上げ用の段階名を持つ", () => {
    render(<MountainCard href={HREF} mountain={createMountain({ difficulty: "上級" })} />);

    expect(screen.getByText("難易度: 上級")).toBeInTheDocument();
    expect(screen.getByText("★★★")).toHaveAttribute("aria-hidden", "true");
  });

  it("日帰り可の山にはその旨を表示する", () => {
    render(<MountainCard href={HREF} mountain={createMountain({ day_trip_flag: true })} />);

    expect(screen.getByText("日帰り可")).toBeInTheDocument();
  });

  it("端数のある所要時間を時間と分で表す", () => {
    render(
      <MountainCard href={HREF} mountain={createMountain({ standard_time_min: 90 })} />,
    );

    expect(screen.getByText(/約1時間30分/)).toBeInTheDocument();
  });

  it("想定外の難易度でも表示が壊れない", () => {
    render(
      <MountainCard href={HREF} mountain={createMountain({ difficulty: "初心者" })} />,
    );

    expect(screen.getByText("☆☆☆")).toBeInTheDocument();
    expect(screen.getByText("難易度: 初心者")).toBeInTheDocument();
  });

  it("カード全体が山詳細画面へのリンクになる", () => {
    const mountain = createMountain({ id: 8, name: "槍ヶ岳" });
    const href = `${mountainDetailPath(mountain.id)}?sort=name`;

    render(<MountainCard href={href} mountain={mountain} />);

    // 行のどこを押しても進めるよう、リンクは山名だけでなくカード全体を包む。
    const link = screen.getByRole("link", { name: /槍ヶ岳/ });
    expect(link).toHaveAttribute("href", href);
    expect(link).toContainElement(screen.getByRole("article"));
  });

  it("一覧では詳細用の項目を出さない", () => {
    const mountain = createMountain({
      description: "都心からアクセス抜群のミシュラン三ツ星山。",
      route_text: "1号路(表参道コース)",
    });

    render(<MountainCard href={HREF} mountain={mountain} />);

    expect(screen.queryByText(/ミシュラン/)).not.toBeInTheDocument();
    expect(screen.queryByText(/1号路/)).not.toBeInTheDocument();
  });
});
