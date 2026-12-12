import type {
  ClimbPlanDocument,
  ClimbPlanDocumentSource,
  ClimbPlanWithMountain,
} from "@/lib/plans/types";

/** 計画書がまだ無い計画。time型の列は秒まで返るため、DBと同じ形で持つ。 */
export const PLAN_FIXTURE: ClimbPlanWithMountain = {
  id: 7,
  user_id: "00000000-0000-0000-0000-000000000000",
  mountain_id: 1,
  planned_date: "2099-08-01",
  route_text: "1号路",
  accommodation_flag: false,
  accommodation_place: null,
  members: "山田太郎",
  summit_time: "10:30:00",
  descent_time: null,
  gear_text: "レインウェア",
  mountains: { name: "高尾山" },
};

/** 作成済みの計画書。計画から写し取ったあと、宿泊と時刻を書き換えた状態。 */
export const DOCUMENT_FIXTURE: ClimbPlanDocument = {
  id: 3,
  climb_plan_id: PLAN_FIXTURE.id,
  mountain_name: "高尾山",
  planned_date: "2099-08-02",
  route_text: "稲荷山コース",
  accommodation_flag: true,
  accommodation_place: "薬王院",
  members: null,
  summit_time: "11:00:00",
  descent_time: "15:30:00",
  gear_text: null,
  climber_name: "山田太郎",
  contact_phone: "090-1234-5678",
  emergency_contact: "山田花子 090-8765-4321",
};

export const SOURCE_WITHOUT_DOCUMENT: ClimbPlanDocumentSource = {
  plan: PLAN_FIXTURE,
  document: null,
};

export const SOURCE_WITH_DOCUMENT: ClimbPlanDocumentSource = {
  plan: PLAN_FIXTURE,
  document: DOCUMENT_FIXTURE,
};
