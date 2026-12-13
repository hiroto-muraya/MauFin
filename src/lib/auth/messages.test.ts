import { AuthError } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import {
  INVALID_INVITE_CODE_MARKER,
  isInvalidInviteCodeError,
  LOGIN_STATUS,
  toAuthErrorMessage,
  toLoginNotice,
  toSignInErrorMessage,
} from "@/lib/auth/messages";

describe("toLoginNotice", () => {
  it("登録完了とログアウトは成功として表示する", () => {
    expect(toLoginNotice(LOGIN_STATUS.registered)?.tone).toBe("success");
    expect(toLoginNotice(LOGIN_STATUS.confirmEmail)?.tone).toBe("success");
    expect(toLoginNotice(LOGIN_STATUS.signedOut)?.tone).toBe("success");
  });

  it("確認リンクの失敗はエラーとして表示する", () => {
    expect(toLoginNotice(LOGIN_STATUS.confirmFailed)?.tone).toBe("danger");
  });

  it("すべてのステータスに文言がある", () => {
    for (const status of Object.values(LOGIN_STATUS)) {
      expect(toLoginNotice(status)?.message).toBeTruthy();
    }
  });

  it("ステータスが無い場合は何も出さない", () => {
    expect(toLoginNotice(undefined)).toBeNull();
    expect(toLoginNotice("")).toBeNull();
    expect(toLoginNotice("hoge")).toBeNull();
  });

  it("Objectのプロトタイプのプロパティ名を弾く", () => {
    expect(toLoginNotice("toString")).toBeNull();
    expect(toLoginNotice("constructor")).toBeNull();
  });
});

describe("toAuthErrorMessage", () => {
  it("既知のエラーコードを日本語にする", () => {
    const error = new AuthError("Email exists", 400, "email_exists");
    expect(toAuthErrorMessage(error)).toBe(
      "このメールアドレスは既に登録されています。",
    );
  });

  it("未知のエラーコードは汎用の文言にする", () => {
    const error = new AuthError("Something broke", 500, "unknown_code");
    expect(toAuthErrorMessage(error)).toBe(
      "処理に失敗しました。しばらく時間をおいて再度お試しください。",
    );
  });

  it("エラーコードが無い場合も汎用の文言にする", () => {
    const error = new AuthError("Network down");
    expect(toAuthErrorMessage(error)).toBe(
      "処理に失敗しました。しばらく時間をおいて再度お試しください。",
    );
  });

  it("Supabaseの生のメッセージを画面へ出さない", () => {
    const error = new AuthError("AuthApiError: internal detail", 500, "boom");
    expect(toAuthErrorMessage(error)).not.toContain("internal detail");
  });
});

describe("toSignInErrorMessage", () => {
  it("メール未確認はその旨を伝える", () => {
    const error = new AuthError(
      "Email not confirmed",
      400,
      "email_not_confirmed",
    );
    expect(toSignInErrorMessage(error)).toContain("確認が完了していません");
  });

  it("認証情報の誤りをまとめて同じ文言にする", () => {
    // 未登録なのかパスワード違いなのかを区別できると、
    // アカウントの存在有無を推測されてしまう。
    const invalidCredentials = new AuthError(
      "Invalid login credentials",
      400,
      "invalid_credentials",
    );
    const userNotFound = new AuthError("User not found", 400, "user_not_found");

    const expected = "メールアドレスまたはパスワードが正しくありません。";
    expect(toSignInErrorMessage(invalidCredentials)).toBe(expected);
    expect(toSignInErrorMessage(userNotFound)).toBe(expected);
  });

  it("400以外のエラーは汎用の文言にフォールバックする", () => {
    const error = new AuthError("Service unavailable", 503, "unavailable");
    expect(toSignInErrorMessage(error)).toBe(
      "処理に失敗しました。しばらく時間をおいて再度お試しください。",
    );
  });

  it("レート制限は専用の文言を出す", () => {
    const error = new AuthError("Too many", 429, "over_request_rate_limit");
    expect(toSignInErrorMessage(error)).toContain("リクエストが多すぎます");
  });
});

describe("isInvalidInviteCodeError", () => {
  it("フックが返す目印を含むエラーを招待コード違いと判定する", () => {
    expect(
      isInvalidInviteCodeError(
        new AuthError(
          `${INVALID_INVITE_CODE_MARKER}`,
          422,
          "unexpected_failure",
        ),
      ),
    ).toBe(true);
    expect(
      isInvalidInviteCodeError(
        new AuthError(`Hook rejected: ${INVALID_INVITE_CODE_MARKER}`, 400),
      ),
    ).toBe(true);
  });

  it("ほかのエラーは対象にしない", () => {
    expect(
      isInvalidInviteCodeError(
        new AuthError("Email exists", 400, "email_exists"),
      ),
    ).toBe(false);
  });
});
