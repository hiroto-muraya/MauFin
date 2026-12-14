import type { Metadata } from "next";
import { connection } from "next/server";
import { ClimbRecordForm } from "@/components/records/ClimbRecordForm";
import { AppAlert } from "@/components/ui/AppAlert";
import { listMountainOptions } from "@/lib/mountains/listOptions";
import { todayPlanDate } from "@/lib/plans/date";

export const metadata: Metadata = {
  title: "登山記録 | MauFin",
  description: "登った山の記録を写真とともに残します",
};

/**
 * 登山記録入力画面（仕様書9）。
 *
 * 登山日の初期値と上限に当日を使う。問い合わせを持たない画面のため、そのままでは
 * ビルド時に静的に描画され、当日がビルドした日で固定されてしまう。
 * `connection()` でリクエストのたびに描画させる。
 */
export default async function NewClimbRecordPage() {
  await connection();
  const mountains = await listMountainOptions();

  return (
    <main className="min-h-dvh w-full px-4 pt-24 pb-12 text-content-inverse">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">登山記録</h1>
          <p className="text-sm text-content-inverse/80">
            登った山の思い出を、写真とともに残します。
          </p>
        </header>

        <section
          className="border-ui border-content-inverse/20 bg-surface-inverse/65 p-6"
          aria-labelledby="climb-record-form-heading"
        >
          <h2 id="climb-record-form-heading" className="mb-4 text-lg font-bold">
            記録の内容
          </h2>

          {/*
            当日はサーバーで決めてクライアントへ渡す。
            描画のたびに求めると、サーバーとクライアントで日付が食い違うことがある。
          */}
          {mountains.ok ? (
            <ClimbRecordForm
              today={todayPlanDate()}
              mountains={mountains.mountains}
            />
          ) : (
            <AppAlert tone="danger">
              山の一覧を取得できませんでした。時間をおいてお試しください。
            </AppAlert>
          )}
        </section>
      </div>
    </main>
  );
}
