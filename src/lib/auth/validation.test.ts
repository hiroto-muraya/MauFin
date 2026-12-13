import { describe, expect, it } from "vitest";
import {
  EMAIL_MAX_LENGTH,
  INVITE_CODE_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USER_NAME_MAX_LENGTH,
  validateEmail,
  validateInviteCode,
  validatePassword,
  validatePasswordConfirmation,
  validateUserName,
} from "@/lib/auth/validation";

describe("validateEmail", () => {
  it("正しい形式を受け入れる", () => {
    expect(validateEmail("you@example.com")).toBeNull();
    expect(validateEmail("a.b+c@example.co.jp")).toBeNull();
  });

  it("未入力を弾く", () => {
    expect(validateEmail("")).toBe("メールアドレスを入力してください");
  });

  it("形式が不正なものを弾く", () => {
    expect(validateEmail("example.com")).not.toBeNull();
    expect(validateEmail("you@")).not.toBeNull();
    expect(validateEmail("you@example")).not.toBeNull();
    expect(validateEmail("you example@test.com")).not.toBeNull();
  });

  it("上限文字数ちょうどは通し、超えたら弾く", () => {
    const domain = "@example.com";
    const localPart = "a".repeat(EMAIL_MAX_LENGTH - domain.length);

    expect(validateEmail(`${localPart}${domain}`)).toBeNull();
    expect(validateEmail(`a${localPart}${domain}`)).toBe(
      `メールアドレスは${EMAIL_MAX_LENGTH}文字以内で入力してください`,
    );
  });
});

describe("validatePassword", () => {
  it("未入力を弾く", () => {
    expect(validatePassword("")).toBe("パスワードを入力してください");
  });

  it("下限文字数の境界を正しく判定する", () => {
    expect(validatePassword("a".repeat(PASSWORD_MIN_LENGTH - 1))).toBe(
      `パスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください`,
    );
    expect(validatePassword("a".repeat(PASSWORD_MIN_LENGTH))).toBeNull();
    expect(validatePassword("a".repeat(PASSWORD_MIN_LENGTH + 1))).toBeNull();
  });
});

describe("validatePasswordConfirmation", () => {
  it("一致していれば通す", () => {
    expect(validatePasswordConfirmation("password", "password")).toBeNull();
  });

  it("未入力を弾く", () => {
    expect(validatePasswordConfirmation("password", "")).toBe(
      "確認用パスワードを入力してください",
    );
  });

  it("一致しなければ弾く", () => {
    expect(validatePasswordConfirmation("password", "Password")).toBe(
      "パスワードが一致しません",
    );
  });

  it("パスワード側が空でも確認側が入っていれば不一致として扱う", () => {
    expect(validatePasswordConfirmation("", "password")).toBe(
      "パスワードが一致しません",
    );
  });
});

describe("validateUserName", () => {
  it("未入力を弾く", () => {
    expect(validateUserName("")).toBe("ユーザIDを入力してください");
  });

  it("上限文字数の境界を正しく判定する", () => {
    expect(validateUserName("a".repeat(USER_NAME_MAX_LENGTH))).toBeNull();
    expect(validateUserName("a".repeat(USER_NAME_MAX_LENGTH + 1))).toBe(
      `ユーザIDは${USER_NAME_MAX_LENGTH}文字以内で入力してください`,
    );
  });
});

describe("validateInviteCode", () => {
  it("空ならエラー", () => {
    expect(validateInviteCode("")).toBe("招待コードを入力してください");
  });

  it("上限ちょうどは許可し、超えるとエラー", () => {
    expect(validateInviteCode("A".repeat(INVITE_CODE_MAX_LENGTH))).toBeNull();
    expect(validateInviteCode("A".repeat(INVITE_CODE_MAX_LENGTH + 1))).toBe(
      `招待コードは${INVITE_CODE_MAX_LENGTH}文字以内で入力してください`,
    );
  });

  it("形式が正しければnull(正誤はSupabase側で判定する)", () => {
    expect(validateInviteCode("TOZANBU")).toBeNull();
  });
});
