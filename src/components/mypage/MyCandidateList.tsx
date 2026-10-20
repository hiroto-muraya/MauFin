"use client";

import { useState } from "react";
import { Button } from "react-aria-components";
import { MyPageListContent } from "@/components/mypage/MyPageListContent";
import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { difficultyStars } from "@/config/mountains";
import {
  APP_ROUTES,
  mountainDetailPath,
  planPathForMountain,
} from "@/config/navigation";
import { cn } from "@/lib/cn";
import { deleteMyCandidate } from "@/lib/mypage/client";
import { formatAddedDate } from "@/lib/mypage/format";
import {
  MOUNTAIN_NAME_MISSING_TEXT,
  MY_CANDIDATE_DELETE_MESSAGES,
  MY_CANDIDATE_MESSAGES,
} from "@/lib/mypage/messages";
import type { MyCandidateItem, MyPageListResult } from "@/lib/mypage/types";

type MyCandidateListProps = {
  result: MyPageListResult<MyCandidateItem> | null;
  /** 外せた候補を一覧から取り除く。一覧はマイページ全体で持つため、呼び出し側に任せる。 */
  onRemoved: (candidateId: number) => void;
};

/** 外した結果の通知。外した行は消えるため、一覧の外に出す。 */
type DeleteNotice = { tone: "success" | "danger"; message: string };

/**
 * 登山候補一覧（仕様書10-1）。
 *
 * 各候補から登山計画画面へ進める（格上げ導線）。計画は山に紐づけて作るため、
 * 山詳細画面からの導線と同じく、登る山をURLで引き継ぐ。
 */
export function MyCandidateList({ result, onRemoved }: MyCandidateListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<DeleteNotice | null>(null);

  const remove = async (candidate: MyCandidateItem) => {
    setDeletingId(candidate.candidate_id);
    setNotice(null);

    const deleted = await deleteMyCandidate(candidate.candidate_id);

    setDeletingId(null);
    if (!deleted.ok) {
      setNotice({ tone: "danger", message: deleted.message });
      return;
    }

    onRemoved(candidate.candidate_id);
    setNotice({
      tone: "success",
      message: MY_CANDIDATE_DELETE_MESSAGES.deleted(
        candidate.mountain_name ?? MOUNTAIN_NAME_MISSING_TEXT,
      ),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {notice === null ? null : (
        <AppAlert tone={notice.tone}>{notice.message}</AppAlert>
      )}

      <MyPageListContent
        result={result}
        loadingLabel="登山候補を読み込んでいます"
        empty={
          <>
            <p>{MY_CANDIDATE_MESSAGES.empty}</p>
            <AppLink
              href={APP_ROUTES.search}
              variant="chip"
              icon="search"
              className="self-start"
            >
              山を探す
            </AppLink>
          </>
        }
      >
        {(candidates) => (
          <ul className="flex flex-col gap-3">
            {candidates.map((candidate) => {
              const name =
                candidate.mountain_name ?? MOUNTAIN_NAME_MISSING_TEXT;
              const headingId = `my-candidate-${candidate.candidate_id}-heading`;
              const isDeleting = deletingId === candidate.candidate_id;

              return (
                <li key={candidate.candidate_id}>
                  <article
                    aria-labelledby={headingId}
                    className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <h3 id={headingId} className="text-lg font-bold">
                        <AppLink
                          href={mountainDetailPath(candidate.mountain_id)}
                          className="underline-offset-4 data-[hovered]:underline"
                        >
                          {name}
                        </AppLink>
                      </h3>
                      <p className="text-sm text-content-inverse/85">
                        {formatAddedDate(candidate.created_at)}に追加
                      </p>
                    </div>

                    {candidate.difficulty === null ? null : (
                      <p className="text-sm">
                        <span className="text-content-inverse/70">
                          難易度：
                        </span>
                        <span
                          role="img"
                          aria-label={candidate.difficulty}
                          className="tracking-widest"
                        >
                          {difficultyStars(candidate.difficulty)}
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <AppLink
                        href={planPathForMountain(candidate.mountain_id)}
                        variant="chip"
                        icon="plan"
                      >
                        登山計画を作成
                      </AppLink>
                      <Button
                        aria-label={`${name}を登山候補から外す`}
                        isDisabled={deletingId !== null}
                        onPress={() => remove(candidate)}
                        className={cn(
                          "inline-flex items-center px-3 py-1.5 text-sm text-content-inverse outline-hidden",
                          "border-ui border-content-inverse/35",
                          "data-[hovered]:bg-content-inverse/15 data-[pressed]:bg-content-inverse/20",
                          "data-[focus-visible]:outline-focus data-[focus-visible]:outline-offset-4 data-[focus-visible]:outline-content-inverse",
                          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
                        )}
                      >
                        {isDeleting ? "外しています…" : "候補から外す"}
                      </Button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </MyPageListContent>
    </div>
  );
}
