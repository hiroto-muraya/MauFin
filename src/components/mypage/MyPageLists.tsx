"use client";

import { useCallback, useEffect, useState } from "react";
import { type Key, Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import { MyCandidateList } from "@/components/mypage/MyCandidateList";
import { MyPlanList } from "@/components/mypage/MyPlanList";
import { MyRecordList } from "@/components/mypage/MyRecordList";
import { isMyPageTab, MYPAGE_TABS, type MyPageTab } from "@/config/mypage";
import { myPageTabPath } from "@/config/navigation";
import { cn } from "@/lib/cn";
import {
  fetchMyCandidates,
  fetchMyPlans,
  fetchMyRecords,
} from "@/lib/mypage/client";
import type { MyCandidateItem, MyPageListResult } from "@/lib/mypage/types";

/**
 * 一覧を1度だけ取得し、結果を返す。届くまではnull。
 * 取得の途中で画面を離れたとき、届いた結果で外れた画面を書き換えないようにする。
 */
function useListResult<T>(
  load: () => Promise<MyPageListResult<T>>,
): [
  MyPageListResult<T> | null,
  (update: (current: MyPageListResult<T>) => MyPageListResult<T>) => void,
] {
  const [result, setResult] = useState<MyPageListResult<T> | null>(null);

  useEffect(() => {
    let isActive = true;
    load().then((loaded) => {
      if (isActive) {
        setResult(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [load]);

  const update = useCallback(
    (updater: (current: MyPageListResult<T>) => MyPageListResult<T>) =>
      setResult((current) => (current === null ? null : updater(current))),
    [],
  );

  return [result, update];
}

type MyPageListsProps = {
  /** 最初に開く一覧。URLで指定された値をサーバー側で確かめて渡す。 */
  initialTab: MyPageTab;
};

/**
 * マイページの3つの一覧（仕様書10）。タブで切り替える。
 *
 * 一覧は `/api/mypage/*` から取得する。タブを切り替えるたびに取り直さないよう、
 * 3つとも画面を開いた時点で並行して取得し、結果をここで持つ。
 */
export function MyPageLists({ initialTab }: MyPageListsProps) {
  const [candidates, updateCandidates] = useListResult(fetchMyCandidates);
  const [plans] = useListResult(fetchMyPlans);
  const [records] = useListResult(fetchMyRecords);

  const removeCandidate = (candidateId: number) =>
    updateCandidates((current) =>
      current.ok
        ? {
            ok: true,
            items: current.items.filter(
              (item: MyCandidateItem) => item.candidate_id !== candidateId,
            ),
          }
        : current,
    );

  // 開いている一覧をURLに残し、再読み込みや共有で同じ一覧へ戻れるようにする。
  // 画面の描画に要る情報は手元にあるため、サーバーへ取りに行かない履歴の書き換えで済ませる。
  const changeTab = (key: Key) => {
    const tab = String(key);
    if (isMyPageTab(tab)) {
      window.history.replaceState(null, "", myPageTabPath(tab));
    }
  };

  return (
    <Tabs
      defaultSelectedKey={initialTab}
      onSelectionChange={changeTab}
      className="flex flex-col gap-4"
    >
      <TabList
        aria-label="マイページの一覧"
        className="flex border-b-(length:--border-width-ui) border-content-inverse/20"
      >
        {MYPAGE_TABS.map((tab) => (
          <Tab
            key={tab.key}
            id={tab.key}
            className={cn(
              "-mb-px flex-1 cursor-pointer px-3 py-2.5 text-center text-sm font-medium outline-hidden",
              "border-b-(length:--border-width-ui) border-transparent text-content-inverse/75",
              "transition-[color,border-color] motion-reduce:transition-none",
              "data-[hovered]:text-content-inverse",
              "data-[selected]:border-content-inverse data-[selected]:font-bold data-[selected]:text-content-inverse",
              "data-[focus-visible]:outline-focus data-[focus-visible]:-outline-offset-4 data-[focus-visible]:outline-content-inverse",
            )}
          >
            {tab.label}
          </Tab>
        ))}
      </TabList>

      <TabPanel id="candidates" className="outline-hidden">
        <MyCandidateList result={candidates} onRemoved={removeCandidate} />
      </TabPanel>
      <TabPanel id="plans" className="outline-hidden">
        <MyPlanList result={plans} />
      </TabPanel>
      <TabPanel id="records" className="outline-hidden">
        <MyRecordList result={records} />
      </TabPanel>
    </Tabs>
  );
}
