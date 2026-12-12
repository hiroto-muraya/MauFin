import { describe, expect, it, vi } from "vitest";
import {
  encodeWithinBudget,
  fitWithin,
  PhotoTooLargeError,
  toJpegFileName,
} from "@/lib/records/photoProcessing";

function blobOf(bytes: number): Blob {
  return new Blob([new Uint8Array(bytes)]);
}

describe("fitWithin", () => {
  it("長辺が上限以下なら、そのまま返す(拡大しない)", () => {
    expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(2048, 1000, 2048)).toEqual({ width: 2048, height: 1000 });
  });

  it("横長の写真は、横を上限に合わせて縦横比を保つ", () => {
    expect(fitWithin(4032, 3024, 2048)).toEqual({ width: 2048, height: 1536 });
  });

  it("縦長の写真は、縦を上限に合わせて縦横比を保つ", () => {
    expect(fitWithin(3024, 4032, 2048)).toEqual({ width: 1536, height: 2048 });
  });

  it("極端に細長くても、短辺は1px以上を保つ", () => {
    expect(fitWithin(20000, 1, 2048)).toEqual({ width: 2048, height: 1 });
  });
});

describe("encodeWithinBudget", () => {
  const SIZE = { width: 2000, height: 1000 };

  it("最初の画質で目安に収まれば、そこで止める", async () => {
    const encode = vi.fn().mockResolvedValue(blobOf(100));

    const blob = await encodeWithinBudget(SIZE, 1000, encode);

    expect(blob.size).toBe(100);
    expect(encode).toHaveBeenCalledTimes(1);
    expect(encode).toHaveBeenCalledWith(2000, 1000, 0.85);
  });

  it("収まらなければ、寸法を保ったまま画質を下げていく", async () => {
    const encode = vi
      .fn()
      .mockResolvedValueOnce(blobOf(5000))
      .mockResolvedValueOnce(blobOf(900));

    const blob = await encodeWithinBudget(SIZE, 1000, encode);

    expect(blob.size).toBe(900);
    expect(encode.mock.calls).toEqual([
      [2000, 1000, 0.85],
      [2000, 1000, 0.7],
    ]);
  });

  it("画質を下げても収まらなければ、寸法を縮めてやり直す", async () => {
    const encode = vi.fn().mockImplementation(async (width: number) => {
      return blobOf(width > 1500 ? 5000 : 500);
    });

    const blob = await encodeWithinBudget(SIZE, 1000, encode);

    expect(blob.size).toBe(500);
    // 倍率1(2000px)の3段階を試し、倍率0.75(1500px)で収まる
    expect(encode.mock.calls.map(([width]) => width)).toEqual([
      2000, 2000, 2000, 1500,
    ]);
  });

  it("目安ちょうどなら収まったものとして扱う", async () => {
    const encode = vi.fn().mockResolvedValue(blobOf(1000));

    await expect(encodeWithinBudget(SIZE, 1000, encode)).resolves.toBeDefined();
  });

  it("どこまで下げても収まらなければ、専用のエラーにする", async () => {
    const encode = vi.fn().mockResolvedValue(blobOf(5000));

    await expect(encodeWithinBudget(SIZE, 1000, encode)).rejects.toBeInstanceOf(
      PhotoTooLargeError,
    );
    // 4段階の寸法 × 3段階の画質
    expect(encode).toHaveBeenCalledTimes(12);
  });
});

describe("toJpegFileName", () => {
  it.each([
    ["yama.heic", "yama.jpg"],
    ["IMG_0001.HEIC", "IMG_0001.jpg"],
    ["summit.photo.png", "summit.photo.jpg"],
    ["noext", "noext.jpg"],
    [".hidden", "photo.jpg"],
  ])("%s は %s にする", (name, expected) => {
    expect(toJpegFileName(name)).toBe(expected);
  });
});
