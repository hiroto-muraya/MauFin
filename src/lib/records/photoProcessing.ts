import { PHOTO_MAX_EDGE, PHOTO_TARGET_BYTES } from "@/config/records";

/**
 * 選んだ写真を、送る前にブラウザの中でJPEGへ変換して縮小する。
 *
 * - HEICはChrome・Firefoxなどでは読み込めないため、JPEGに変換する。
 * - スマートフォンの写真は1枚3〜8MBあり、Netlifyのリクエスト上限(6MB)に収まらないため縮小する。
 * - 作り直すので、撮影場所などのExif情報も取り除かれる。公開バケットへ置くため都合がよい。
 */

type Size = { width: number; height: number };

/** 長辺が上限を超えるときだけ、縦横比を保って縮める。拡大はしない。 */
export function fitWithin(
  width: number,
  height: number,
  maxEdge: number,
): Size {
  const longest = Math.max(width, height);
  if (longest <= maxEdge) {
    return { width, height };
  }
  const ratio = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

/** 画質を下げる順。 */
const QUALITIES = [0.85, 0.7, 0.55] as const;
/** 画質を下げても収まらないときに、さらに縮める倍率。 */
const SCALES = [1, 0.75, 0.5, 0.35] as const;

export class PhotoTooLargeError extends Error {
  constructor() {
    super("写真を目安のサイズまで小さくできませんでした");
    this.name = "PhotoTooLargeError";
  }
}

/**
 * 目安のサイズに収まるまで、画質、それでも大きければ寸法を順に下げて符号化する。
 * 符号化の実体は引数で受けるため、ブラウザが無くても手順だけを確かめられる。
 */
export async function encodeWithinBudget(
  size: Size,
  targetBytes: number,
  encode: (width: number, height: number, quality: number) => Promise<Blob>,
): Promise<Blob> {
  for (const scale of SCALES) {
    const width = Math.max(1, Math.round(size.width * scale));
    const height = Math.max(1, Math.round(size.height * scale));
    for (const quality of QUALITIES) {
      const blob = await encode(width, height, quality);
      if (blob.size <= targetBytes) {
        return blob;
      }
    }
  }
  throw new PhotoTooLargeError();
}

/** 元のファイル名の拡張子を .jpg に替える。 */
export function toJpegFileName(name: string): string {
  const base = name.replace(/\.[^./\\]+$/, "");
  return `${base === "" ? "photo" : base}.jpg`;
}

/**
 * 画像を読み込む。ブラウザが読めない形式(Safari以外のHEICなど)は、
 * 変換用のライブラリで読む。ライブラリは大きいため、必要になったときにだけ取り込む。
 */
async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (error) {
    const { heicTo, isHeic } = await import("heic-to");
    if (!(await isHeic(file))) {
      throw error;
    }
    return heicTo({ blob: file, type: "bitmap" });
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob === null
          ? reject(new Error("JPEGへの変換に失敗しました"))
          : resolve(blob),
      "image/jpeg",
      quality,
    );
  });
}

/** 写真1枚をJPEGに変換して縮小する。 */
export async function processPhoto(file: File): Promise<File> {
  const bitmap = await decode(file);
  try {
    const fitted = fitWithin(bitmap.width, bitmap.height, PHOTO_MAX_EDGE);
    const blob = await encodeWithinBudget(
      fitted,
      PHOTO_TARGET_BYTES,
      (width, height, quality) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (context === null) {
          throw new Error("画像を処理できません");
        }
        // 透明な部分がJPEGで黒くならないよう、先に白で塗る。
        context.fillStyle = "#fff";
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);
        return canvasToBlob(canvas, quality);
      },
    );
    return new File([blob], toJpegFileName(file.name), {
      type: "image/jpeg",
      lastModified: file.lastModified,
    });
  } finally {
    bitmap.close();
  }
}

export type ProcessedPhotos = {
  photos: File[];
  /** 読み込めなかったファイルの名前。 */
  failedNames: string[];
};

/**
 * 複数の写真を順に処理する。メモリを抑えるため並列にはしない。
 * 1枚が失敗しても、ほかの写真は処理を続ける。
 */
export async function processPhotos(
  files: readonly File[],
): Promise<ProcessedPhotos> {
  const photos: File[] = [];
  const failedNames: string[] = [];

  for (const file of files) {
    try {
      photos.push(await processPhoto(file));
    } catch (error) {
      console.error("写真の変換に失敗しました", error);
      failedNames.push(file.name);
    }
  }

  return { photos, failedNames };
}
