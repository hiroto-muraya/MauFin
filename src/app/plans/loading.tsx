import { PageSkeleton } from "@/components/layouts/PageSkeleton";

/** 登る山と登録済みの計画一覧を取得している間の骨組み。区画は山・フォーム・一覧の3つ。 */
export default function ClimbPlanLoading() {
  return <PageSkeleton label="登山計画を読み込んでいます" cardCount={3} />;
}
