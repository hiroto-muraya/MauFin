import { MyPageListContent } from "@/components/mypage/MyPageListContent";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES } from "@/config/navigation";
import {
  MY_RECORD_MESSAGES,
  RECORD_MOUNTAIN_NAME_EMPTY_TEXT,
} from "@/lib/mypage/messages";
import type { MyPageListResult, MyRecordItem } from "@/lib/mypage/types";
import { formatPlanDate } from "@/lib/plans/date";

type MyRecordListProps = {
  result: MyPageListResult<MyRecordItem> | null;
};

/** 登山記録一覧（仕様書10-3）。最初に登録した写真を添えて、どの山行かを見分けやすくする。 */
export function MyRecordList({ result }: MyRecordListProps) {
  return (
    <MyPageListContent
      result={result}
      loadingLabel="登山記録を読み込んでいます"
      empty={
        <>
          <p>{MY_RECORD_MESSAGES.empty}</p>
          <AppLink
            href={APP_ROUTES.newRecord}
            variant="chip"
            icon="record"
            className="self-start"
          >
            登山記録を作成
          </AppLink>
        </>
      }
    >
      {(records) => (
        <ul className="flex flex-col gap-3">
          {records.map((record) => {
            const headingId = `my-record-${record.record_id}-heading`;

            return (
              <li key={record.record_id}>
                <article
                  aria-labelledby={headingId}
                  className="flex gap-4 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
                >
                  <div className="size-20 shrink-0 overflow-hidden bg-surface-field">
                    {record.thumbnail_photo_url === null ? null : (
                      // 山名と日付が隣にあるため、写真は読み上げない。
                      // biome-ignore lint/performance/noImgElement: StorageのURLはプロジェクトごとに変わり、next/image のホスト許可を書けない
                      <img
                        src={record.thumbnail_photo_url}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 id={headingId} className="truncate text-lg font-bold">
                      {record.mountain_name ?? RECORD_MOUNTAIN_NAME_EMPTY_TEXT}
                    </h3>
                    <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <div className="flex gap-2">
                        <dt className="text-content-inverse/70">登山日</dt>
                        <dd>{formatPlanDate(record.climbed_date)}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-content-inverse/70">天候</dt>
                        <dd>{record.weather}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </MyPageListContent>
  );
}
