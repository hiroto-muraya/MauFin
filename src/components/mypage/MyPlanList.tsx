import { MyPageListContent } from "@/components/mypage/MyPageListContent";
import { AppLink } from "@/components/ui/AppLink";
import { APP_ROUTES, planDocumentPath } from "@/config/navigation";
import {
  MOUNTAIN_NAME_MISSING_TEXT,
  MY_PLAN_MESSAGES,
} from "@/lib/mypage/messages";
import type { MyPageListResult, MyPlanItem } from "@/lib/mypage/types";
import { formatPlanDate } from "@/lib/plans/date";

type MyPlanListProps = {
  result: MyPageListResult<MyPlanItem> | null;
};

/**
 * 登山計画一覧（仕様書10-2）。
 *
 * 各計画から登山計画書画面へ進める（格上げ導線）。計画書は計画1件に1つなので、
 * 作成済みかどうかで「作成」と「開く」を言い分け、押す前に行き先が分かるようにする。
 */
export function MyPlanList({ result }: MyPlanListProps) {
  return (
    <MyPageListContent
      result={result}
      loadingLabel="登山計画を読み込んでいます"
      empty={
        <>
          <p>{MY_PLAN_MESSAGES.empty}</p>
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
      {(plans) => (
        <ul className="flex flex-col gap-3">
          {plans.map((plan) => {
            const headingId = `my-plan-${plan.plan_id}-heading`;

            return (
              <li key={plan.plan_id}>
                <article
                  aria-labelledby={headingId}
                  className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 id={headingId} className="text-lg font-bold">
                      {plan.mountain_name ?? MOUNTAIN_NAME_MISSING_TEXT}
                    </h3>
                    <p className="text-sm text-content-inverse/85">
                      {formatPlanDate(plan.planned_date)}
                    </p>
                  </div>

                  <AppLink
                    href={planDocumentPath(plan.plan_id)}
                    variant="chip"
                    icon="record"
                    className="self-start"
                  >
                    {plan.has_document
                      ? "登山計画書を開く"
                      : "登山計画書を作成"}
                  </AppLink>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </MyPageListContent>
  );
}
