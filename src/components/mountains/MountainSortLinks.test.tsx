import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MountainSortLinks } from "@/components/mountains/MountainSortLinks";
import { SORT_OPTIONS } from "@/config/mountains";
import { APP_ROUTES } from "@/config/navigation";
import { SEARCH_FIELD } from "@/lib/mountains/criteria";
import type { SearchCriteria } from "@/lib/mountains/types";

const CRITERIA: SearchCriteria = {
  region: "長野県",
  difficulty: "中級",
  elevation: null,
  dayTrip: true,
  sort: "name",
};

function hrefOf(label: string): string {
  const link = screen.getByRole("link", { name: label });
  return link.getAttribute("href") ?? "";
}

describe("MountainSortLinks", () => {
  it("並び替えの選択肢をすべてリンクで出す", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    for (const option of SORT_OPTIONS) {
      expect(
        screen.getByRole("link", { name: option.label }),
      ).toBeInTheDocument();
    }
  });

  it("一覧画面へのリンクになっている", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    expect(hrefOf("標高が低い順")).toContain(APP_ROUTES.searchResults);
  });

  it("並び順だけを差し替える", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    const params = new URLSearchParams(hrefOf("標高が低い順").split("?")[1]);
    expect(params.get(SEARCH_FIELD.sort)).toBe("elevation");
  });

  it("現在の検索条件をリンク先へ引き継ぐ", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    const params = new URLSearchParams(hrefOf("難易度順").split("?")[1]);
    expect(params.get(SEARCH_FIELD.region)).toBe("長野県");
    expect(params.get(SEARCH_FIELD.difficulty)).toBe("中級");
    expect(params.get(SEARCH_FIELD.dayTrip)).toBe("true");
  });

  it("選択中の並び順が分かるようにする", () => {
    render(<MountainSortLinks criteria={{ ...CRITERIA, sort: "elevation" }} />);

    expect(screen.getByRole("link", { name: "標高が低い順" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "山名順" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("選択中の並び順にもリンクを張り、押しても条件が変わらない", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    const params = new URLSearchParams(hrefOf("山名順").split("?")[1]);
    expect(params.get(SEARCH_FIELD.sort)).toBe("name");
    expect(params.get(SEARCH_FIELD.region)).toBe("長野県");
  });

  it("選択肢ごとに別のアイコンを出す", () => {
    // 同じアイコンが並ぶと、アイコンが並び順の手掛かりにならない。
    const { container } = render(<MountainSortLinks criteria={CRITERIA} />);
    const shapes = Array.from(container.querySelectorAll("svg")).map(
      (svg) => svg.innerHTML,
    );

    expect(shapes).toHaveLength(SORT_OPTIONS.length);
    expect(new Set(shapes).size).toBe(SORT_OPTIONS.length);
  });

  it("スクリーンリーダー向けに並び替えのまとまりだと分かるようにする", () => {
    render(<MountainSortLinks criteria={CRITERIA} />);

    expect(
      screen.getByRole("navigation", { name: "並び替え" }),
    ).toBeInTheDocument();
  });
});
