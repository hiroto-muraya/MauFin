import type { ReactNode } from "react";
import { MountainCandidateButton } from "@/components/mountains/MountainCandidateButton";
import { MountainPhoto } from "@/components/mountains/MountainPhoto";
import { MountainNameTransition } from "@/components/transitions/MountainNameTransition";
import { AppLink } from "@/components/ui/AppLink";
import { difficultyStars } from "@/config/mountains";
import { planPathForMountain } from "@/config/navigation";
import {
  formatDayTrip,
  formatElevation,
  formatStandardTime,
  toSafeHttpUrl,
} from "@/lib/mountains/format";
import { MOUNTAIN_UNREGISTERED_TEXT } from "@/lib/mountains/messages";
import type { Mountain } from "@/lib/mountains/types";

type MountainDetailProps = {
  mountain: Mountain;
  /** ログイン中の利用者が、この山をすでに登山候補に加えているか。 */
  isCandidate: boolean;
};

type DetailRowProps = {
  term: string;
  children: ReactNode;
};

function DetailRow({ term, children }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-0.5 border-hairline border-content-inverse/20 px-3 py-2.5">
      <dt className="text-xs text-content-inverse/70">{term}</dt>
      <dd className="text-sm leading-relaxed">{children}</dd>
    </div>
  );
}

/**
 * 山詳細画面の本体。仕様書6-1の表示項目をすべて出す。
 * DBで null を許している項目は「未登録」に置き換え、行そのものは残す。
 */
export function MountainDetail({ mountain, isCandidate }: MountainDetailProps) {
  const mapUrl = toSafeHttpUrl(mountain.map_link);

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          {/* 段階名は「難易度」の行が読み上げるため、★は装飾として扱う。 */}
          <p
            aria-hidden="true"
            className="text-xl leading-none tracking-[0.2em] text-feedback-success"
          >
            {difficultyStars(mountain.difficulty)}
          </p>

          <p className="shrink-0 border-hairline border-content-inverse/30 px-2 py-0.5 text-xs text-content-inverse/90">
            {formatDayTrip(mountain.day_trip_flag)}
          </p>
        </div>

        <h1 className="text-3xl leading-tight font-bold">
          <MountainNameTransition mountainId={mountain.id}>
            {mountain.name}
          </MountainNameTransition>
        </h1>
      </header>

      {/* 別の山へ移ったら「読み込めなかった」状態を持ち越さないよう作り直す。 */}
      <MountainPhoto
        key={mountain.image_url ?? "no-image"}
        mountainName={mountain.name}
        imageUrl={mountain.image_url}
      />

      <section
        className="flex flex-col gap-2 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
        aria-labelledby="overview-heading"
      >
        <h2 id="overview-heading" className="text-lg font-bold">
          概要
        </h2>
        <p className="text-sm leading-relaxed text-content-inverse/85">
          {mountain.description ?? MOUNTAIN_UNREGISTERED_TEXT}
        </p>
      </section>

      <section
        className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
        aria-labelledby="facts-heading"
      >
        <h2 id="facts-heading" className="text-lg font-bold">
          山の情報
        </h2>

        <dl className="grid gap-2 sm:grid-cols-2">
          <DetailRow term="地域">{mountain.region}</DetailRow>
          <DetailRow term="標高">
            {formatElevation(mountain.elevation_m)}
          </DetailRow>
          <DetailRow term="難易度">{mountain.difficulty}</DetailRow>
          <DetailRow term="所要時間">
            {formatStandardTime(mountain.standard_time_min)}
          </DetailRow>
          <DetailRow term="交通アクセス">{mountain.access_text}</DetailRow>
          <DetailRow term="登山ルート">
            {mountain.route_text ?? MOUNTAIN_UNREGISTERED_TEXT}
          </DetailRow>
          <DetailRow term="地図">
            {mapUrl === null ? (
              MOUNTAIN_UNREGISTERED_TEXT
            ) : (
              <AppLink
                href={mapUrl}
                variant="chip"
                icon="region"
                target="_blank"
                rel="noreferrer"
              >
                地図を開く
                <span className="sr-only">（新しいタブで開く）</span>
              </AppLink>
            )}
          </DetailRow>
        </dl>
      </section>

      <div className="flex flex-col items-start gap-4">
        <AppLink
          href={planPathForMountain(mountain.id)}
          variant="action"
          icon="plan"
        >
          登山計画を作成
        </AppLink>

        <MountainCandidateButton
          mountainId={mountain.id}
          mountainName={mountain.name}
          initialAdded={isCandidate}
        />
      </div>
    </article>
  );
}
