import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTE_UNDECIDED_TEXT } from "@/config/plans";
import {
  createInitialClimbPlanDocumentFormState,
  DOCUMENT_FIELD,
} from "@/lib/plans/documentFormState";
import { PLAN_FIELD } from "@/lib/plans/formState";
import {
  CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES,
  CLIMB_PLAN_DOCUMENT_MESSAGES,
} from "@/lib/plans/messages";
import {
  DOCUMENT_FIXTURE,
  PLAN_FIXTURE,
  SOURCE_WITH_DOCUMENT,
  SOURCE_WITHOUT_DOCUMENT,
} from "@/test/fixtures/plans";

const { saveClimbPlanDocument } = vi.hoisted(() => ({
  saveClimbPlanDocument: vi.fn(),
}));

vi.mock("@/lib/plans/client", () => ({ saveClimbPlanDocument }));

const { submitClimbPlanDocument } = await import(
  "@/lib/plans/documentFormAction"
);

const STATE_WITHOUT_DOCUMENT = createInitialClimbPlanDocumentFormState(
  SOURCE_WITHOUT_DOCUMENT,
);
const STATE_WITH_DOCUMENT =
  createInitialClimbPlanDocumentFormState(SOURCE_WITH_DOCUMENT);

function createFormData(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const fields: Record<string, string> = {
    // 計画書は登録済みの計画から作るため、過去日も受け付ける。
    [PLAN_FIELD.plannedDate]: "2000-01-01",
    [PLAN_FIELD.routeText]: "1号路",
    [PLAN_FIELD.accommodationFlag]: "false",
    [PLAN_FIELD.members]: "",
    [PLAN_FIELD.summitTime]: "09:00",
    [PLAN_FIELD.descentTime]: "15:00",
    [PLAN_FIELD.gearText]: "",
    [DOCUMENT_FIELD.climberName]: " 山田太郎 ",
    [DOCUMENT_FIELD.contactPhone]: "090-1234-5678",
    [DOCUMENT_FIELD.emergencyContact]: "山田花子 090-8765-4321",
    ...overrides,
  };

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  saveClimbPlanDocument.mockResolvedValue({
    ok: true,
    document: DOCUMENT_FIXTURE,
  });
});

describe("submitClimbPlanDocument", () => {
  it("計画書が未作成なら作成として、入力値をAPIの本文へ変換して渡す", async () => {
    await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData(),
    );

    expect(saveClimbPlanDocument).toHaveBeenCalledWith(
      PLAN_FIXTURE.id,
      "create",
      {
        planned_date: "2000-01-01",
        route_text: "1号路",
        accommodation_flag: false,
        accommodation_place: null,
        members: null,
        summit_time: "09:00",
        descent_time: "15:00",
        gear_text: null,
        climber_name: "山田太郎",
        contact_phone: "090-1234-5678",
        emergency_contact: "山田花子 090-8765-4321",
      },
    );
  });

  // 作成済みの計画書へのPOSTはAPIが409で拒む。
  it("計画書が作成済みなら更新として渡す", async () => {
    await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITH_DOCUMENT,
      createFormData(),
    );

    expect(saveClimbPlanDocument.mock.calls[0][1]).toBe("update");
  });

  it("一度作成したあとの保存は更新になる", async () => {
    const created = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData(),
    );
    await submitClimbPlanDocument(PLAN_FIXTURE.id, created, createFormData());

    expect(saveClimbPlanDocument.mock.calls.map((call) => call[1])).toEqual([
      "create",
      "update",
    ]);
  });

  // 計画書APIは空文字をそのまま保存するため、登山計画と同じく「未定」を補う。
  it("登山ルートが未入力なら「未定」で送る", async () => {
    await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData({ [PLAN_FIELD.routeText]: "  " }),
    );

    expect(saveClimbPlanDocument.mock.calls[0][2].route_text).toBe(
      ROUTE_UNDECIDED_TEXT,
    );
  });

  it("保存できたら保存済みの計画書を持ち、完了を知らせる", async () => {
    const state = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData(),
    );

    expect(state.savedDocument).toBe(DOCUMENT_FIXTURE);
    expect(state.justSaved).toBe(true);
    expect(state.formError).toBeNull();
  });

  it("登山者の情報が空なら送らずに項目ごとのエラーを返す", async () => {
    const state = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData({
        [DOCUMENT_FIELD.climberName]: " ",
        [DOCUMENT_FIELD.contactPhone]: "",
        [DOCUMENT_FIELD.emergencyContact]: "",
      }),
    );

    expect(saveClimbPlanDocument).not.toHaveBeenCalled();
    expect(state.fieldErrors).toEqual({
      [DOCUMENT_FIELD.climberName]:
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.climberNameRequired,
      [DOCUMENT_FIELD.contactPhone]:
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.contactPhoneRequired,
      [DOCUMENT_FIELD.emergencyContact]:
        CLIMB_PLAN_DOCUMENT_FIELD_MESSAGES.emergencyContactRequired,
    });
  });

  it("宿泊するのに宿泊場所が無ければ送らない", async () => {
    const state = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData({ [PLAN_FIELD.accommodationFlag]: "true" }),
    );

    expect(saveClimbPlanDocument).not.toHaveBeenCalled();
    expect(state.fieldErrors).toHaveProperty(PLAN_FIELD.accommodationPlace);
  });

  // 検証で止めても、それまでに保存した計画書でPDFを作れるようにしておく。
  it("検証エラーでも保存済みの計画書は失わない", async () => {
    const state = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITH_DOCUMENT,
      createFormData({ [DOCUMENT_FIELD.climberName]: "" }),
    );

    expect(state.savedDocument).toBe(DOCUMENT_FIXTURE);
    expect(state.justSaved).toBe(false);
  });

  it("保存に失敗したらフォーム全体のエラーを返し、入力値は残す", async () => {
    saveClimbPlanDocument.mockResolvedValue({
      ok: false,
      message: CLIMB_PLAN_DOCUMENT_MESSAGES.unavailable,
    });

    const state = await submitClimbPlanDocument(
      PLAN_FIXTURE.id,
      STATE_WITHOUT_DOCUMENT,
      createFormData({ [PLAN_FIELD.members]: "佐藤花子" }),
    );

    expect(state.formError).toBe(CLIMB_PLAN_DOCUMENT_MESSAGES.unavailable);
    expect(state.values.members).toBe("佐藤花子");
    expect(state.savedDocument).toBeNull();
  });
});
