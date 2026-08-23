import { difficultyStars } from "@/config/mountains";
import {
  formatDayTrip,
  formatElevation,
  formatStandardTime,
} from "@/lib/mountains/format";
import type { Mountain } from "@/lib/mountains/types";

type MountainCardProps = {
  mountain: Mountain;
};

export function MountainCard({ mountain }: MountainCardProps) {
  return (
    <article className="flex flex-col gap-2 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-lg leading-none tracking-[0.2em] text-feedback-success">
          {/* ★だけでは難易度が伝わらないため、読み上げには段階名を渡す。 */}
          <span aria-hidden="true">{difficultyStars(mountain.difficulty)}</span>
          <span className="sr-only">難易度: {mountain.difficulty}</span>
        </p>

        <p className="shrink-0 border-hairline border-content-inverse/30 px-2 py-0.5 text-xs text-content-inverse/90">
          {formatDayTrip(mountain.day_trip_flag)}
        </p>
      </div>

      <h3 className="text-xl leading-tight font-bold text-content-inverse">
        {mountain.name}
      </h3>

      <p className="text-sm text-content-inverse/85">
        {mountain.region}
        <span aria-hidden="true"> ・ </span>
        {formatElevation(mountain.elevation_m)}
        <span aria-hidden="true"> ・ </span>
        {formatStandardTime(mountain.standard_time_min)}
      </p>

      <p className="text-sm leading-relaxed text-content-inverse/70">
        {mountain.access_text}
      </p>
    </article>
  );
}
