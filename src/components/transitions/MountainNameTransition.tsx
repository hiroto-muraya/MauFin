import type { ReactNode } from "react";
import { AppViewTransition } from "@/components/transitions/AppViewTransition";
import { mountainNameTransitionName } from "@/config/transitions";

type MountainNameTransitionProps = {
  mountainId: number;
  children: ReactNode;
};

/**
 * 画面をまたいで同じものとして動かす山名。
 * 一覧のカード → 詳細 → 登山計画で、選んだ山名が大きさと位置を変えながら移る。
 *
 * 同じ名前は1画面に1つしか置けないため、同じ山が複数並びうる場所（計画一覧など）では使わない。
 * inline-block にするのは、折り返した行ごとに分かれると1つの形として動かせないため。
 */
export function MountainNameTransition({
  mountainId,
  children,
}: MountainNameTransitionProps) {
  return (
    <AppViewTransition
      name={mountainNameTransitionName(mountainId)}
      share="morph"
    >
      <span className="inline-block">{children}</span>
    </AppViewTransition>
  );
}
