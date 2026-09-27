import { describe, expect, it } from "vitest";
import { TIME_UNSPECIFIED_VALUE } from "@/config/plans";
import {
  createInitialClimbPlanDocumentFormState,
  toPlanTimeKey,
} from "@/lib/plans/documentFormState";
import {
  DOCUMENT_FIXTURE,
  SOURCE_WITH_DOCUMENT,
  SOURCE_WITHOUT_DOCUMENT,
} from "@/test/fixtures/plans";

describe("toPlanTimeKey", () => {
  // time型の列は秒まで返る。選択肢の `HH:MM` に揃えないと初期値が選ばれない。
  it("秒付きの時刻を選択肢の形へ揃える", () => {
    expect(toPlanTimeKey("09:30:00")).toBe("09:30");
  });

  it("未設定は「指定なし」にする", () => {
    expect(toPlanTimeKey(null)).toBe(TIME_UNSPECIFIED_VALUE);
  });

  // 保存し直すとAPIに30分刻み以外として拒まれるため。
  it("選択肢に無い時刻は「指定なし」にする", () => {
    expect(toPlanTimeKey("09:15:00")).toBe(TIME_UNSPECIFIED_VALUE);
  });
});

describe("createInitialClimbPlanDocumentFormState", () => {
  it("計画書が未作成なら計画の内容を引き継ぎ、登山者の情報は空から始める", () => {
    const state = createInitialClimbPlanDocumentFormState(
      SOURCE_WITHOUT_DOCUMENT,
    );

    expect(state.values).toEqual({
      plannedDate: "2099-08-01",
      routeText: "1号路",
      accommodation: "false",
      accommodationPlace: "",
      members: "山田太郎",
      summitTime: "10:30",
      descentTime: TIME_UNSPECIFIED_VALUE,
      gearText: "レインウェア",
      climberName: "",
      contactPhone: "",
      emergencyContact: "",
    });
    expect(state.savedDocument).toBeNull();
  });

  it("計画書が作成済みなら計画ではなく計画書の内容を出す", () => {
    const state = createInitialClimbPlanDocumentFormState(SOURCE_WITH_DOCUMENT);

    expect(state.values).toEqual({
      plannedDate: "2099-08-02",
      routeText: "稲荷山コース",
      accommodation: "true",
      accommodationPlace: "薬王院",
      members: "",
      summitTime: "11:00",
      descentTime: "15:30",
      gearText: "",
      climberName: "山田太郎",
      contactPhone: "090-1234-5678",
      emergencyContact: "山田花子 090-8765-4321",
    });
    expect(state.savedDocument).toBe(DOCUMENT_FIXTURE);
  });
});
