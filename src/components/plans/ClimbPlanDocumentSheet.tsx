import { ROUTE_UNDECIDED_TEXT } from "@/config/plans";
import { formatPlanTime } from "@/lib/plans/format";
import type { ClimbPlanDocument } from "@/lib/plans/types";

/** 未入力の項目に出す文言。印刷物に空欄を残すと、書き忘れと区別できない。 */
const EMPTY_TEXT = "なし";

function formatAccommodation(document: ClimbPlanDocument): string {
  if (!document.accommodation_flag) {
    return "宿泊しない";
  }
  return `宿泊する（${document.accommodation_place ?? EMPTY_TEXT}）`;
}

type ClimbPlanDocumentSheetProps = {
  document: ClimbPlanDocument;
};

/**
 * 印刷用の登山計画書（仕様書8-2の「PDF保存」）。
 *
 * PDFはブラウザの印刷機能で作る。そのため画面には出さず、印刷するときだけ表示し、
 * 代わりにフォームや共通ヘッダーを隠す。紙に載せるので、画面の配色は使わず白地に黒で描く。
 */
export function ClimbPlanDocumentSheet({
  document,
}: ClimbPlanDocumentSheetProps) {
  const rows: [string, string][] = [
    ["山名", document.mountain_name ?? EMPTY_TEXT],
    ["登山日", document.planned_date],
    ["登山ルート", document.route_text ?? ROUTE_UNDECIDED_TEXT],
    ["宿泊", formatAccommodation(document)],
    ["メンバー", document.members ?? EMPTY_TEXT],
    ["登頂予定時刻", formatPlanTime(document.summit_time)],
    ["下山予定時刻", formatPlanTime(document.descent_time)],
    ["持ち物（ギア等）", document.gear_text ?? EMPTY_TEXT],
    ["登山者の氏名", document.climber_name],
    ["連絡先", document.contact_phone],
    ["緊急連絡先", document.emergency_contact],
  ];

  return (
    <article
      className="hidden bg-white text-black print:block"
      aria-label="印刷用の登山計画書"
    >
      <h1 className="mb-6 text-2xl font-bold">登山計画書</h1>
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th className="w-40 border-ui border-black px-3 py-2 text-left align-top font-bold">
                {label}
              </th>
              <td className="border-ui border-black px-3 py-2 whitespace-pre-wrap">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
