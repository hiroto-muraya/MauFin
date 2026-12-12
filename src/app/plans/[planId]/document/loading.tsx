import { PageSkeleton } from "@/components/layouts/PageSkeleton";

/** 計画と計画書を取得している間の骨組み。区画は計画の内容と登山者の情報の2つ。 */
export default function ClimbPlanDocumentLoading() {
  return <PageSkeleton label="登山計画書を読み込んでいます" cardCount={2} />;
}
