import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
});
