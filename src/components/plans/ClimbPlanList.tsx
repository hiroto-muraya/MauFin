import { AppAlert } from "@/components/ui/AppAlert";
import { AppLink } from "@/components/ui/AppLink";
import { planDocumentPath } from "@/config/navigation";
import { ROUTE_UNDECIDED_TEXT } from "@/config/plans";
import { formatPlanDate } from "@/lib/plans/date";
import { formatPlanTime } from "@/lib/plans/format";
import { CLIMB_PLAN_LIST_MESSAGES } from "@/lib/plans/messages";
import type { ClimbPlanListResult } from "@/lib/plans/types";

type ClimbPlanListProps = {
  result: ClimbPlanListResult;
};

/**
 * 登録済みの登山計画の一覧。
 *
 * 各計画から登山計画書画面へ進める。計画書は計画1件に1つなので、
 * 作成済みかどうかで「作成」と「開く」を言い分け、押す前に行き先が分かるようにする。
 */
export function ClimbPlanList({ result }: ClimbPlanListProps) {
  return (
    <section
      className="flex flex-col gap-4"
      aria-labelledby="climb-plan-list-heading"
    >
      <h2 id="climb-plan-list-heading" className="text-lg font-bold">
        登録済みの登山計画
      </h2>

      {!result.ok ? (
        <AppAlert tone="danger">{result.message}</AppAlert>
      ) : result.plans.length === 0 ? (
        <p className="border-ui border-content-inverse/20 bg-surface-inverse/65 p-4 text-sm leading-relaxed text-content-inverse/85">
          {CLIMB_PLAN_LIST_MESSAGES.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.plans.map((plan) => (
            <li key={plan.id}>
              <article
                className="flex flex-col gap-3 border-ui border-content-inverse/20 bg-surface-inverse/65 p-4"
                aria-labelledby={`climb-plan-${plan.id}-heading`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3
                    id={`climb-plan-${plan.id}-heading`}
                    className="text-lg font-bold"
                  >
                    {plan.mountains?.name ?? "山の情報がありません"}
                  </h3>
                  <p className="text-sm text-content-inverse/85">
                    {formatPlanDate(plan.planned_date)}
                  </p>
                </div>

                <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                  <div className="flex gap-2 sm:col-span-2">
                    <dt className="shrink-0 text-content-inverse/70">ルート</dt>
                    <dd>{plan.route_text || ROUTE_UNDECIDED_TEXT}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-content-inverse/70">登頂</dt>
                    <dd>{formatPlanTime(plan.summit_time)}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-content-inverse/70">下山</dt>
                    <dd>{formatPlanTime(plan.descent_time)}</dd>
                  </div>
                </dl>

                <AppLink
                  href={planDocumentPath(plan.id)}
                  variant="chip"
                  icon="record"
                  className="self-start"
                >
                  {plan.hasDocument ? "登山計画書を開く" : "登山計画書を作成"}
                </AppLink>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
