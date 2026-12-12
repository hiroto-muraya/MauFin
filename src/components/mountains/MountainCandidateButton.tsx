"use client";

import { useEffect, useRef, useState } from "react";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppButton } from "@/components/ui/AppButton";
import { AppLink } from "@/components/ui/AppLink";
import { myPageTabPath } from "@/config/navigation";
import { addMountainCandidate } from "@/lib/candidates/client";
import { MOUNTAIN_CANDIDATE_ADD_MESSAGES } from "@/lib/candidates/messages";

type MountainCandidateButtonProps = {
  mountainId: number;
  mountainName: string;
  /** 画面を開いた時点で、すでに登山候補に加えているか。 */
  initialAdded: boolean;
};

/** 追加した結果の通知。 */
type AddNotice = { tone: "success" | "danger"; message: string };

/**
 * 山詳細画面の「登山候補に追加」ボタン（仕様書6-1）。
 *
 * 追加済みの山ではボタンを出さず、候補が並ぶマイページへの導線に置き換える。
 * 同じ山を何度も追加できないことを、押してから知らせるのではなく最初から見せるため。
 */
export function MountainCandidateButton({
  mountainId,
  mountainName,
  initialAdded,
}: MountainCandidateButtonProps) {
  const [isAdded, setIsAdded] = useState(initialAdded);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState<AddNotice | null>(null);
  const addedRef = useRef<HTMLDivElement>(null);

  // 押したボタンが消えると操作の位置を見失うため、置き換わった導線へ移す。
  useEffect(() => {
    if (isAdded && notice?.tone === "success") {
      addedRef.current?.focus();
    }
  }, [isAdded, notice]);

  const add = async () => {
    setIsAdding(true);
    setNotice(null);

    const result = await addMountainCandidate(mountainId);

    setIsAdding(false);
    if (!result.ok) {
      setNotice({ tone: "danger", message: result.message });
      return;
    }

    setIsAdded(true);
    setNotice({
      tone: "success",
      message: MOUNTAIN_CANDIDATE_ADD_MESSAGES.added(mountainName),
    });
  };

  return (
    <div className="flex flex-col items-start gap-3">
      {isAdded ? (
        <div
          ref={addedRef}
          tabIndex={-1}
          className="flex flex-wrap items-center gap-3 outline-hidden"
        >
          <p className="text-sm">登山候補に追加済みです</p>
          <AppLink
            href={myPageTabPath("candidates")}
            variant="chip"
            icon="person"
          >
            マイページで見る
          </AppLink>
        </div>
      ) : (
        <AppButton
          variant="secondary"
          icon="star"
          isDisabled={isAdding}
          onPress={add}
        >
          {isAdding ? "追加しています…" : "登山候補に追加"}
        </AppButton>
      )}

      {notice === null ? null : (
        <AppAlert tone={notice.tone}>{notice.message}</AppAlert>
      )}
    </div>
  );
}
