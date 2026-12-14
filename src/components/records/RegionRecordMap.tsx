"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MapAttribution } from "@/components/records/MapAttribution";
import {
  OKINAWA_INSET_TRANSFORM,
  PREFECTURE_SHAPES,
} from "@/config/japanMapData";
import { APP_ROUTES } from "@/config/navigation";
import type { Region } from "@/config/regions";
import { cn } from "@/lib/cn";
import { RECORD_MOUNTAIN_NAME_EMPTY_TEXT } from "@/lib/mypage/messages";
import { formatPlanDate } from "@/lib/plans/date";
import { pinPositions, type RecordMapItem } from "@/lib/records/map";

type RegionRecordMapProps = {
  region: Region;
  /** この地方の記録。 */
  records: readonly RecordMapItem[];
};

/** ピンを散らす半径。地図の幅に対する割合で決め、拡大率が違う地方でも見た目を揃える。 */
const PIN_SPREAD_RATIO = 0.035;

function recordName(record: RecordMapItem): string {
  return record.mountain_name ?? RECORD_MOUNTAIN_NAME_EMPTY_TEXT;
}

/**
 * 地方ごとの登山記録マップ。地図のピンか一覧の記録を選ぶと、詳細を開く。
 * 選択は画面の中だけで持つ。記録は最初に全件を受け取っているため、通信は要らない。
 */
export function RegionRecordMap({ region, records }: RegionRecordMapProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [vx, vy, vw, vh] = region.viewBox;

  const pins = useMemo(
    () => pinPositions(records, vw * PIN_SPREAD_RATIO),
    [records, vw],
  );
  const selected = records.find((record) => record.record_id === selectedId);
  const recordedPrefectures = new Set(
    records.map((record) => record.prefecture),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section
        aria-label={`${region.name}の地図`}
        className="flex flex-col gap-3 self-start border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
      >
        {/* ピンは地図の上に重ねるため、地図と同じ縦横比の枠に入れて位置を割合で決める。 */}
        <div
          className="relative mx-auto w-full max-w-xl"
          style={{ aspectRatio: `${vw} / ${vh}` }}
        >
          <svg
            viewBox={`${vx} ${vy} ${vw} ${vh}`}
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            {region.prefectureIds.map((id) => {
              const shape = PREFECTURE_SHAPES[id];
              const hasRecord = recordedPrefectures.has(shape.name);
              return (
                <path
                  key={id}
                  d={shape.d}
                  transform={
                    id === "okinawa" ? OKINAWA_INSET_TRANSFORM : undefined
                  }
                  strokeLinejoin="round"
                  strokeWidth={0.3}
                  className={
                    hasRecord
                      ? "fill-emerald-100 stroke-white"
                      : "fill-white/10 stroke-white/35"
                  }
                />
              );
            })}
            {region.prefectureIds.includes("okinawa") ? (
              <rect
                x={1}
                y={326}
                width={80}
                height={66}
                className="fill-none stroke-white/45"
                strokeWidth={0.6}
                strokeDasharray="3 2"
              />
            ) : null}
          </svg>

          {pins.map((pin) => {
            const record = records.find((r) => r.record_id === pin.record_id);
            if (record === undefined) {
              return null;
            }
            const isSelected = record.record_id === selectedId;
            return (
              <button
                key={pin.record_id}
                type="button"
                aria-label={`${recordName(record)} ${formatPlanDate(record.climbed_date)}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(record.record_id)}
                style={{
                  left: `${((pin.x - vx) / vw) * 100}%`,
                  top: `${((pin.y - vy) / vh) * 100}%`,
                }}
                className={cn(
                  "group absolute z-10 -translate-x-1/2 -translate-y-1/2 outline-hidden",
                  // 見た目は小さく、押せる範囲は広く取る。
                  "flex size-8 items-center justify-center",
                )}
              >
                <span
                  className={cn(
                    "block rounded-full border-2 bg-amber-400 transition-[width,height]",
                    isSelected
                      ? "size-5 border-emerald-950"
                      : "size-3.5 border-white group-hover:size-4",
                    "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-white",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 whitespace-nowrap bg-white px-2 py-0.5 text-xs font-bold text-emerald-950",
                    isSelected ? "block" : "hidden group-hover:block",
                  )}
                >
                  {recordName(record)}
                </span>
              </button>
            );
          })}
        </div>
        <MapAttribution />
      </section>

      <section aria-label="記録" className="flex flex-col gap-3">
        {selected === undefined ? (
          <RecordList records={records} onSelect={setSelectedId} />
        ) : (
          <RecordDetail record={selected} onBack={() => setSelectedId(null)} />
        )}
      </section>
    </div>
  );
}

type RecordListProps = {
  records: readonly RecordMapItem[];
  onSelect: (recordId: number) => void;
};

function RecordList({ records, onSelect }: RecordListProps) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4 text-sm">
        <p>この地方の登山記録はまだありません。</p>
        <Link
          href={APP_ROUTES.newRecord}
          className="self-start underline underline-offset-2"
        >
          登山記録を作成
        </Link>
      </div>
    );
  }

  return (
    <>
      <h2 className="text-base font-bold">
        この地方の記録{" "}
        <span className="font-normal text-content-inverse/70">
          {records.length}件
        </span>
      </h2>
      <ul className="flex flex-col gap-2">
        {records.map((record) => (
          <li key={record.record_id}>
            <button
              type="button"
              onClick={() => onSelect(record.record_id)}
              className="flex w-full items-center gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-3 text-left outline-hidden hover:bg-surface-inverse/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content-inverse"
            >
              <Thumbnail url={record.photo_urls[0] ?? null} size="size-14" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-bold">{recordName(record)}</span>
                <span className="text-xs text-content-inverse/70">
                  {record.prefecture}
                </span>
                <span className="text-xs text-content-inverse/70">
                  {formatPlanDate(record.climbed_date)}　天候 {record.weather}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Thumbnail({ url, size }: { url: string | null; size: string }) {
  return (
    <span
      className={cn("block shrink-0 overflow-hidden bg-surface-field", size)}
    >
      {url === null ? null : (
        // 山名と日付が隣にあるため、写真は読み上げない。
        // biome-ignore lint/performance/noImgElement: StorageのURLはプロジェクトごとに変わり、next/image のホスト許可を書けない
        <img
          src={url}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      )}
    </span>
  );
}

type RecordDetailProps = {
  record: RecordMapItem;
  onBack: () => void;
};

/** 記録の詳細。記録にある項目だけを出す。 */
function RecordDetail({ record, onBack }: RecordDetailProps) {
  return (
    <article
      aria-labelledby="record-detail-heading"
      className="flex flex-col gap-4 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
    >
      <button
        type="button"
        onClick={onBack}
        className="self-start text-sm underline underline-offset-2 outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content-inverse"
      >
        一覧に戻る
      </button>

      {record.photo_urls.length === 0 ? null : (
        <ul className="grid grid-cols-3 gap-2">
          {record.photo_urls.map((url, index) => (
            <li key={url} className={index === 0 ? "col-span-3" : undefined}>
              {/* 山名が見出しにあるため、写真は読み上げない。 */}
              {/* biome-ignore lint/performance/noImgElement: StorageのURLはプロジェクトごとに変わり、next/image のホスト許可を書けない */}
              <img
                src={url}
                alt=""
                loading="lazy"
                className={cn(
                  "w-full object-cover",
                  index === 0 ? "max-h-72" : "aspect-[3/2]",
                )}
              />
            </li>
          ))}
        </ul>
      )}

      <h2 id="record-detail-heading" className="text-2xl font-bold">
        {recordName(record)}
      </h2>

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-content-inverse/70">都道府県</dt>
          <dd>{record.prefecture}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-content-inverse/70">登山日</dt>
          <dd>{formatPlanDate(record.climbed_date)}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-content-inverse/70">天候</dt>
          <dd>{record.weather}</dd>
        </div>
      </dl>

      {record.comment === null ? null : (
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {record.comment}
        </p>
      )}
    </article>
  );
}
