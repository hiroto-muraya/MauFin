import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MountainPhoto } from "@/components/mountains/MountainPhoto";
import { MOUNTAIN_NO_PHOTO_TEXT } from "@/lib/mountains/messages";

describe("MountainPhoto", () => {
  it("登録された写真を出す", () => {
    render(
      <MountainPhoto
        mountainName="高尾山"
        imageUrl="https://example.com/images/takao.jpg"
      />,
    );

    expect(screen.getByRole("img", { name: "高尾山の写真" })).toHaveAttribute(
      "src",
      "https://example.com/images/takao.jpg",
    );
  });

  it("未登録なら写真を出さない", () => {
    render(<MountainPhoto mountainName="高尾山" imageUrl={null} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText(MOUNTAIN_NO_PHOTO_TEXT)).toBeInTheDocument();
  });

  // image_url は自由入力の列なので、srcへ流し込む前にスキームを確かめる。
  it.each(["javascript:alert(1)", "data:image/png;base64,AAAA", "/a.jpg"])(
    "%s は写真として扱わない",
    (imageUrl) => {
      render(<MountainPhoto mountainName="高尾山" imageUrl={imageUrl} />);

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    },
  );

  // DBのimage_urlは現状ダミーのURLで、そのままでは全ての山で画像が割れる。
  it("読み込めなかった写真は代わりの枠に差し替える", () => {
    render(
      <MountainPhoto
        mountainName="高尾山"
        imageUrl="https://example.com/images/takao.jpg"
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "高尾山の写真" }));

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText(MOUNTAIN_NO_PHOTO_TEXT)).toBeInTheDocument();
  });

  describe("読み込みの演出", () => {
    const PHOTO_URL = "https://example.com/images/takao.jpg";

    function photoFrame() {
      return screen.getByRole("img", { name: "高尾山の写真" }).parentElement;
    }

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("読み込み中は骨組みを出し、写真は読み込み中として扱う", () => {
      render(<MountainPhoto mountainName="高尾山" imageUrl={PHOTO_URL} />);

      expect(photoFrame()).toHaveAttribute("data-state", "loading");
      expect(photoFrame()).toHaveAttribute("aria-busy", "true");
    });

    it("読み込めたら写真を現す", () => {
      render(<MountainPhoto mountainName="高尾山" imageUrl={PHOTO_URL} />);

      fireEvent.load(screen.getByRole("img", { name: "高尾山の写真" }));

      expect(photoFrame()).toHaveAttribute("data-state", "loaded");
      expect(photoFrame()).toHaveAttribute("aria-busy", "false");
    });

    // サーバーで描画した写真は、イベントが付く前に読み込みを終えていることがある。
    it("描画した時点で読み込み済みなら、読み込みの通知を待たずに現す", () => {
      vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(
        true,
      );
      vi.spyOn(
        HTMLImageElement.prototype,
        "naturalWidth",
        "get",
      ).mockReturnValue(640);

      render(<MountainPhoto mountainName="高尾山" imageUrl={PHOTO_URL} />);

      expect(photoFrame()).toHaveAttribute("data-state", "loaded");
    });

    it("描画した時点で読み込みに失敗していれば、代わりの枠に差し替える", () => {
      vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(
        true,
      );
      vi.spyOn(
        HTMLImageElement.prototype,
        "naturalWidth",
        "get",
      ).mockReturnValue(0);

      render(<MountainPhoto mountainName="高尾山" imageUrl={PHOTO_URL} />);

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByText(MOUNTAIN_NO_PHOTO_TEXT)).toBeInTheDocument();
    });
  });
});
