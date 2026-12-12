import { MountainNameTransition } from "@/components/transitions/MountainNameTransition";
import { AppLink } from "@/components/ui/AppLink";
import { difficultyStars } from "@/config/mountains";
import { mountainDetailPath } from "@/config/navigation";
import {
  formatDayTrip,
  formatElevation,
  formatStandardTime,
} from "@/lib/mountains/format";
import { MOUNTAIN_UNREGISTERED_TEXT } from "@/lib/mountains/messages";
import type { Mountain } from "@/lib/mountains/types";

type ClimbPlanMountainSummaryProps = {
  mountain: Mountain;
};

/**
 * 仕様書7-1の「登る山」。詳細画面から引き継いだ山を表示だけする。
 *
 * 計画を立てる手掛かりになる項目に絞り、残りは詳細画面へのリンクに任せる。
 * ここで山を選び直させないのは、登る山がURLで決まっているため。
 */
export function ClimbPlanMountainSummary({
  mountain,
}: ClimbPlanMountainSummaryProps) {
  return (
    <section
      className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
      aria-labelledby="climb-plan-mountain-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="climb-plan-mountain-heading" className="text-lg font-bold">
          登る山
        </h2>
        <p className="shrink-0 border-hairline border-content-inverse/30 px-2 py-0.5 text-xs text-content-inverse/90">
          {formatDayTrip(mountain.day_trip_flag)}
        </p>
      </div>

      <p className="text-2xl leading-tight font-bold">
        <MountainNameTransition mountainId={mountain.id}>
          {mountain.name}
        </MountainNameTransition>
      </p>

      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
        <div className="flex gap-2">
          <dt className="shrink-0 text-content-inverse/70">地域</dt>
          <dd>{mountain.region}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 text-content-inverse/70">標高</dt>
          <dd>{formatElevation(mountain.elevation_m)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 text-content-inverse/70">難易度</dt>
          <dd>
            {mountain.difficulty}
            {/* ★は「難易度」の値を言い換えたものなので、読み上げからは外す。 */}
            <span
              aria-hidden="true"
              className="ml-2 tracking-[0.2em] text-feedback-success"
            >
              {difficultyStars(mountain.difficulty)}
            </span>
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 text-content-inverse/70">所要時間</dt>
          <dd>{formatStandardTime(mountain.standard_time_min)}</dd>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <dt className="shrink-0 text-content-inverse/70">登録済みのルート</dt>
          <dd>{mountain.route_text ?? MOUNTAIN_UNREGISTERED_TEXT}</dd>
        </div>
      </dl>

      <AppLink
        href={mountainDetailPath(mountain.id)}
        variant="chip"
        icon="mountain"
        className="self-start"
      >
        山の詳細を見る
      </AppLink>
    </section>
  );
}
