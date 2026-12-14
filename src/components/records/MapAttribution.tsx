import { MAP_ATTRIBUTION } from "@/config/japanMapData";

/** 日本地図の出典。CC BY 4.0 のため、地図を出す画面には必ず添える。 */
export function MapAttribution() {
  return (
    <p className="text-xs text-content-inverse/70">
      <a
        href={MAP_ATTRIBUTION.href}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2"
      >
        {MAP_ATTRIBUTION.label}
      </a>
    </p>
  );
}
