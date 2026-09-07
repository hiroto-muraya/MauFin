"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { toSafeHttpUrl } from "@/lib/mountains/format";
import { MOUNTAIN_NO_PHOTO_TEXT } from "@/lib/mountains/messages";

type MountainPhotoProps = {
  mountainName: string;
  /** mountainsテーブルの image_url。未登録も、読み込めないURLもありうる。 */
  imageUrl: string | null;
};

const frameStyles =
  "aspect-[16/9] w-full border-ui border-content-inverse/20 object-cover";

function PhotoPlaceholder() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-2 border-ui border-content-inverse/20 bg-surface-inverse/40 py-10">
      <AppIcon name="mountain" size="xl" />
      <p className="text-xs text-content-inverse/70">{MOUNTAIN_NO_PHOTO_TEXT}</p>
    </div>
  );
}

/**
 * 山の写真。
 *
 * 未登録の山があるうえ、登録済みでも読み込めないURLが入っていることがある
 * （仕様書6-1の「どの写真つかうか要検討」のとおり写真は未確定）。
 * どちらの場合も割れた画像は見せず、写真がまだ無いことを伝える枠に置き換える。
 */
export function MountainPhoto({ mountainName, imageUrl }: MountainPhotoProps) {
  const [isBroken, setIsBroken] = useState(false);
  const safeUrl = toSafeHttpUrl(imageUrl);

  if (safeUrl === null || isBroken) {
    return <PhotoPlaceholder />;
  }

  return (
    // next/image は最適化のため配信元のホストを事前に許可する必要があるが、
    // image_url は自由入力の列でホストが定まらないため、素の img で表示する。
    // biome-ignore lint/performance/noImgElement: 配信元が不定で next/image のホスト許可を書けない
    <img
      src={safeUrl}
      alt={`${mountainName}の写真`}
      onError={() => setIsBroken(true)}
      className={frameStyles}
    />
  );
}
