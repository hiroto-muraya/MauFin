import Link from "next/link";
import { MapAttribution } from "@/components/records/MapAttribution";
import {
  OKINAWA_INSET_TRANSFORM,
  PREFECTURE_SHAPES,
} from "@/config/japanMapData";
import { myPageTabPath, recordRegionPath } from "@/config/navigation";
import { JAPAN_VIEW_BOX, REGIONS } from "@/config/regions";
import { cn } from "@/lib/cn";
import type { RegionCounts } from "@/lib/records/map";

type RecordRegionSelectProps = {
  counts: RegionCounts;
};

/** 件数に応じた塗り。記録のある地方ほど明るくして、どこに登ったかが地図で分かるようにする。 */
function regionFill(count: number): string {
  if (count === 0) {
    return "fill-white/10 stroke-white/35";
  }
  return count >= 3
    ? "fill-emerald-100 stroke-white"
    : "fill-emerald-300 stroke-white";
}

/**
 * 登山記録の地方選択。日本地図の地方、または一覧の地方を選ぶと、その地方の地図へ進む。
 * 地図は見た目のための入口で、キーボードと読み上げには右の一覧の方を使ってもらう。
 */
export function RecordRegionSelect({ counts }: RecordRegionSelectProps) {
  const [vx, vy, vw, vh] = JAPAN_VIEW_BOX;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section
          aria-label="日本地図"
          className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
        >
          <svg
            viewBox={`${vx} ${vy} ${vw} ${vh}`}
            role="img"
            aria-label="日本地図。地方を選ぶと、その地方の登山記録の地図へ進みます"
            className="mx-auto h-auto w-full max-w-lg"
          >
            {REGIONS.map((region) => (
              <Link
                key={region.id}
                href={recordRegionPath(region.id)}
                aria-label={`${region.name} ${counts.byRegion[region.id]}件`}
                tabIndex={-1}
              >
                <g
                  className={cn(
                    "stroke-[0.35] transition-opacity hover:opacity-80",
                    regionFill(counts.byRegion[region.id]),
                  )}
                >
                  {region.prefectureIds.map((id) => (
                    <path
                      key={id}
                      d={PREFECTURE_SHAPES[id].d}
                      transform={
                        id === "okinawa" ? OKINAWA_INSET_TRANSFORM : undefined
                      }
                      strokeLinejoin="round"
                    />
                  ))}
                </g>
              </Link>
            ))}
            <rect
              x={1}
              y={326}
              width={80}
              height={66}
              className="fill-none stroke-white/45"
              strokeWidth={0.6}
              strokeDasharray="3 2"
            />
          </svg>
          <MapAttribution />
        </section>

        <section aria-label="地方" className="flex flex-col gap-3">
          <ul className="grid grid-cols-2 gap-3">
            {REGIONS.map((region) => {
              const count = counts.byRegion[region.id];
              return (
                <li key={region.id}>
                  <Link
                    href={recordRegionPath(region.id)}
                    className="flex h-full min-h-20 flex-col justify-center gap-1 border-ui border-content-inverse/20 bg-surface-inverse/65 px-4 py-3 outline-hidden hover:bg-surface-inverse/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content-inverse"
                  >
                    <span className="text-lg font-bold">{region.name}</span>
                    <span
                      className={cn(
                        "text-sm",
                        count === 0
                          ? "text-content-inverse/50"
                          : "text-content-inverse/80",
                      )}
                    >
                      {count === 0 ? "記録なし" : `${count}件の記録`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {counts.unassigned === 0 ? null : (
        <p className="text-sm text-content-inverse/80">
          山を選ばずに登録した記録が{counts.unassigned}
          件あります。地図には出ませんが、
          <Link
            href={myPageTabPath("records")}
            className="underline underline-offset-2"
          >
            マイページの登山記録
          </Link>
          で見られます。
        </p>
      )}
    </div>
  );
}
