"use client";

import { useEffect, useId, useState } from "react";
import { Button, FileTrigger } from "react-aria-components";
import { AppButton } from "@/components/ui/AppButton";
import { isPhotoFile, PHOTO_ACCEPTED_TYPES } from "@/config/records";
import { cn } from "@/lib/cn";

/** 選んだ写真1枚。同じ名前のファイルを選んでも区別できるよう、選んだ時点で識別子を振る。 */
export type SelectedPhoto = {
  key: string;
  file: File;
};

/** ファイル選択の結果を、画像だけに絞って選択済みの写真へ変換する。 */
export function toSelectedPhotos(files: FileList | null): SelectedPhoto[] {
  return Array.from(files ?? [])
    .filter(isPhotoFile)
    .map((file) => ({ key: crypto.randomUUID(), file }));
}

type ClimbRecordPhotoFieldProps = {
  photos: readonly SelectedPhoto[];
  onChange: (photos: SelectedPhoto[]) => void;
  /** 送信時の検証で見つかった誤り。写真はフォームの入力ではないため、項目の外から渡す。 */
  errorMessage?: string;
  isDisabled?: boolean;
};

/**
 * 選んだ写真の縮小表示。
 * 表示用のURLはファイルごとに作ったまま残ると解放されないため、外れたときに破棄する。
 */
function PhotoThumbnail({ file }: { file: File }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return src === null ? (
    <span aria-hidden="true" className="size-full bg-surface-field" />
  ) : (
    // biome-ignore lint/performance/noImgElement: 端末内のファイルを表示するため next/image の最適化を通せない
    <img src={src} alt="" className="size-full object-cover" />
  );
}

/**
 * 仕様書9-1の写真の入力欄。複数枚を選べ、選び直しても前に選んだ写真に追加される。
 *
 * 選んだ写真はファイルの入力欄ではなく呼び出し側の状態で持つ。入力欄の値はフォームの
 * リセットで消えるうえ、1枚ずつ取り除くこともできないため。
 */
export function ClimbRecordPhotoField({
  photos,
  onChange,
  errorMessage,
  isDisabled = false,
}: ClimbRecordPhotoFieldProps) {
  const descriptionId = useId();
  const errorId = useId();
  const hasError = errorMessage !== undefined;

  return (
    <fieldset
      aria-describedby={
        hasError ? `${descriptionId} ${errorId}` : descriptionId
      }
      className="flex min-w-0 flex-col gap-1.5"
    >
      {/* legendはfieldsetの並びに加わらないため、間隔は余白で取る。 */}
      <legend className="mb-1.5 text-sm font-medium text-content-inverse">
        写真
        <span className="ml-1 text-feedback-danger" aria-hidden="true">
          *
        </span>
      </legend>

      {photos.length === 0 ? null : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map(({ key, file }) => (
            <li
              key={key}
              className="flex flex-col gap-1.5 border-ui border-content-inverse/25 bg-surface-field p-2"
            >
              <div className="aspect-square w-full overflow-hidden">
                <PhotoThumbnail file={file} />
              </div>
              <span className="truncate text-xs text-content-inverse/80">
                {file.name}
              </span>
              <Button
                aria-label={`${file.name}を取り除く`}
                isDisabled={isDisabled}
                onPress={() =>
                  onChange(photos.filter((photo) => photo.key !== key))
                }
                className={cn(
                  "self-start px-2 py-1 text-xs text-content-inverse outline-hidden",
                  "border-hairline border-content-inverse/35",
                  "data-[hovered]:bg-content-inverse/15",
                  "data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-action-primary",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
                )}
              >
                取り除く
              </Button>
            </li>
          ))}
        </ul>
      )}

      <FileTrigger
        acceptedFileTypes={PHOTO_ACCEPTED_TYPES}
        allowsMultiple
        onSelect={(files) => onChange([...photos, ...toSelectedPhotos(files)])}
      >
        <AppButton
          variant="secondary"
          isDisabled={isDisabled}
          className="self-start"
        >
          {photos.length === 0 ? "写真を選ぶ" : "写真を追加"}
        </AppButton>
      </FileTrigger>

      <p id={descriptionId} className="text-xs text-content-inverse/70">
        {photos.length === 0
          ? "1枚以上選んでください。複数枚まとめて選べます"
          : `${photos.length}枚選択中`}
      </p>

      {hasError ? (
        <p id={errorId} className="text-sm text-feedback-danger">
          {errorMessage}
        </p>
      ) : null}
    </fieldset>
  );
}
