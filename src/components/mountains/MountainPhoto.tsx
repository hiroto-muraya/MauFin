"use client";

import { useCallback, useState } from "react";
import { AppIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { toSafeHttpUrl } from "@/lib/mountains/format";
import { MOUNTAIN_NO_PHOTO_TEXT } from "@/lib/mountains/messages";

type MountainPhotoProps = {
  mountainName: string;
  /** mountainsテーブルの image_url。未登録も、読み込めないURLもありうる。 */
  imageUrl: string | null;
};

/** 写真の読み込み状態。見た目の切り替えと、テストでの確認に使う。 */
type PhotoState = "loading" | "loaded" | "broken";

function PhotoPlaceholder() {
  return (
    // 読み込めないと分かった時点で急に差し替わらないよう、枠はフェードで現れる。
    <div className="flex w-full animate-photo-placeholder-in flex-col items-center justify-center gap-2 border-ui border-content-inverse/20 bg-surface-inverse/40 py-10 motion-reduce:animate-none">
      <AppIcon name="mountain" size="xl" />
      <p className="text-xs text-content-inverse/70">
        {MOUNTAIN_NO_PHOTO_TEXT}
      </p>
    </div>
  );
}

/**
 * 写真の読み込み状態を、描画された時点の <img> から読み取る。
 *
 * サーバーで描画した <img> は、Reactがイベントを付ける前に読み込みを終えていることがある。
 * その場合 onLoad / onError は二度と呼ばれず、写真が透明なまま残ってしまうため、
 * 要素が付いた時点で読み込み済みかどうかを確かめる。
 */
function readPhotoState(image: HTMLImageElement): PhotoState {
  if (!image.complete) {
    return "loading";
  }
  return image.naturalWidth > 0 ? "loaded" : "broken";
}

/**
 * 山の写真。
 *
 * 読み込み中は写真と同じ大きさの骨組みを出し、読み込めたらぼかしと拡大が解けながら
 * 浮かび上がらせる。写真が届いた瞬間に画面が跳ねたり、急に現れたりしないようにする。
 *
 * 未登録の山があるうえ、登録済みでも読み込めないURLが入っていることがある
 * （仕様書6-1の「どの写真つかうか要検討」のとおり写真は未確定）。
 * どちらの場合も割れた画像は見せず、写真がまだ無いことを伝える枠に置き換える。
 */
export function MountainPhoto({ mountainName, imageUrl }: MountainPhotoProps) {
  const [state, setState] = useState<PhotoState>("loading");
  const safeUrl = toSafeHttpUrl(imageUrl);

  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image === null) {
      return;
    }
    const current = readPhotoState(image);
    if (current !== "loading") {
      setState(current);
    }
  }, []);

  if (safeUrl === null || state === "broken") {
    return <PhotoPlaceholder />;
  }

  const isLoaded = state === "loaded";

  return (
    <div
      data-state={state}
      aria-busy={!isLoaded}
      className="relative aspect-[16/9] w-full overflow-hidden border-ui border-content-inverse/20 bg-surface-inverse/40"
    >
      {/* 読み込み中の骨組み。写真が現れるのに合わせて消える。 */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          "transition-opacity duration-500 motion-reduce:transition-none",
          isLoaded ? "opacity-0" : "animate-pulse opacity-100",
        )}
      >
        <AppIcon name="mountain" size="xl" />
      </div>

      {/*
        next/image は最適化のため配信元のホストを事前に許可する必要があるが、
        image_url は自由入力の列でホストが定まらないため、素の img で表示する。
      */}
      {/* biome-ignore lint/performance/noImgElement: 配信元が不定で next/image のホスト許可を書けない */}
      <img
        ref={imageRef}
        src={safeUrl}
        alt={`${mountainName}の写真`}
        onLoad={() => setState("loaded")}
        onError={() => setState("broken")}
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          "transition-[opacity,scale,filter] duration-1000 ease-photo-reveal",
          // 動きを減らす設定では拡大とぼかしをやめ、透明度だけで現す。
          "motion-reduce:transition-opacity motion-reduce:duration-300",
          isLoaded
            ? "scale-100 opacity-100 blur-none"
            : "scale-105 opacity-0 blur-md motion-reduce:scale-100 motion-reduce:blur-none",
        )}
      />
    </div>
  );
}
