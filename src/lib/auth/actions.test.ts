import { AuthError } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { APP_ROUTES } from "@/config/navigation";
import {
  SIGN_IN_FIELD,
  SIGN_IN_INITIAL_STATE,
  SIGN_UP_FIELD,
  SIGN_UP_INITIAL_STATE,
} from "@/lib/auth/formState";
import { LOGIN_STATUS } from "@/lib/auth/messages";

const {
  createSupabaseServerClient,
  redirect,
  signInWithPassword,
  signUp,
  signOut,
} = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
  // 本番の redirect は例外を投げて以降の処理を止めるため、同じ挙動にする。
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("next/navigation", () => ({ redirect }));

const { signInAction, signOutAction, signUpAction } = await import(
  "@/lib/auth/actions"
);

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }
  return data;
}

function redirectedTo(url: string): string {
  return `NEXT_REDIRECT:${url}`;
}

beforeEach(() => {
  vi.clearAllMocks();
  createSupabaseServerClient.mockResolvedValue({
    auth: { signInWithPassword, signUp, signOut },
  });
  signInWithPassword.mockResolvedValue({ error: null });
  signUp.mockResolvedValue({ data: { session: null }, error: null });
  signOut.mockResolvedValue({ error: null });
});

describe("signInAction", () => {
  it("成功したらトップ画面へ遷移する", async () => {
    await expect(
      signInAction(
        SIGN_IN_INITIAL_STATE,
        formData({ email: "you@example.com", password: "password123" }),
      ),
    ).rejects.toThrow(redirectedTo(APP_ROUTES.home));

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "you@example.com",
      password: "password123",
    });
  });

  it("メールアドレスの前後の空白を取り除いて送る", async () => {
    await expect(
      signInAction(
        SIGN_IN_INITIAL_STATE,
        formData({ email: "  you@example.com  ", password: "password123" }),
      ),
    ).rejects.toThrow(redirectedTo(APP_ROUTES.home));

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "you@example.com",
      password: "password123",
    });
  });

  it("入力に不備があればSupabaseを呼ばない", async () => {
    const state = await signInAction(
      SIGN_IN_INITIAL_STATE,
      formData({ email: "invalid", password: "" }),
    );

    expect(signInWithPassword).not.toHaveBeenCalled();
    expect(state.fieldErrors[SIGN_IN_FIELD.email]).toBeTruthy();
    expect(state.fieldErrors[SIGN_IN_FIELD.password]).toBeTruthy();
    expect(state.formError).toBeNull();
  });

  it("入力し直せるようにメールアドレスを保持する", async () => {
    const state = await signInAction(
      SIGN_IN_INITIAL_STATE,
      formData({ email: "you@example.com", password: "" }),
    );

    expect(state.values.email).toBe("you@example.com");
  });

  it("認証に失敗したらフォーム全体のエラーとして返す", async () => {
    signInWithPassword.mockResolvedValue({
      error: new AuthError(
        "Invalid login credentials",
        400,
        "invalid_credentials",
      ),
    });

    const state = await signInAction(
      SIGN_IN_INITIAL_STATE,
      formData({ email: "you@example.com", password: "password123" }),
    );

    expect(state.formError).toBe(
      "メールアドレスまたはパスワードが正しくありません。",
    );
    expect(state.fieldErrors).toEqual({});
  });

  it("パスワードは保持しない", async () => {
    signInWithPassword.mockResolvedValue({
      error: new AuthError("Invalid", 400, "invalid_credentials"),
    });

    const state = await signInAction(
      SIGN_IN_INITIAL_STATE,
      formData({ email: "you@example.com", password: "secret-password" }),
    );

    expect(JSON.stringify(state)).not.toContain("secret-password");
  });
});

describe("signUpAction", () => {
  const validInput = {
    email: "you@example.com",
    password: "password123",
    passwordConfirmation: "password123",
    userName: "yamano",
    inviteCode: "TOZANBU",
  };

  it("入力に不備があればSupabaseを呼ばない", async () => {
    const state = await signUpAction(
      SIGN_UP_INITIAL_STATE,
      formData({
        email: "invalid",
        password: "short",
        passwordConfirmation: "mismatch",
        userName: "",
        inviteCode: "",
      }),
    );

    expect(signUp).not.toHaveBeenCalled();
    expect(state.fieldErrors[SIGN_UP_FIELD.email]).toBeTruthy();
    expect(state.fieldErrors[SIGN_UP_FIELD.password]).toBeTruthy();
    expect(state.fieldErrors[SIGN_UP_FIELD.passwordConfirmation]).toBeTruthy();
    expect(state.fieldErrors[SIGN_UP_FIELD.userName]).toBeTruthy();
    expect(state.fieldErrors[SIGN_UP_FIELD.inviteCode]).toBeTruthy();
  });

  it("ユーザIDと招待コードをメタデータとして送る", async () => {
    await expect(
      signUpAction(SIGN_UP_INITIAL_STATE, formData(validInput)),
    ).rejects.toThrow("NEXT_REDIRECT:");

    expect(signUp).toHaveBeenCalledWith({
      email: "you@example.com",
      password: "password123",
      options: { data: { user_name: "yamano", invite_code: "TOZANBU" } },
    });
  });

  it("招待コードの前後の空白を取り除いて送る", async () => {
    await expect(
      signUpAction(
        SIGN_UP_INITIAL_STATE,
        formData({ ...validInput, inviteCode: "  TOZANBU  " }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:");

    expect(signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: { data: { user_name: "yamano", invite_code: "TOZANBU" } },
      }),
    );
  });

  it("招待コードが違うときは招待コード欄のエラーとして返す", async () => {
    signUp.mockResolvedValue({
      data: { session: null },
      error: new AuthError("invalid_invite_code", 422, "unexpected_failure"),
    });

    const state = await signUpAction(
      SIGN_UP_INITIAL_STATE,
      formData({ ...validInput, inviteCode: "WRONG" }),
    );

    expect(state.formError).toBeNull();
    expect(state.fieldErrors).toEqual({
      [SIGN_UP_FIELD.inviteCode]: "招待コードが正しくありません",
    });
    expect(state.values.inviteCode).toBe("WRONG");
  });

  it("メール確認が必要なら確認を促す通知つきでログイン画面へ送る", async () => {
    signUp.mockResolvedValue({ data: { session: null }, error: null });

    await expect(
      signUpAction(SIGN_UP_INITIAL_STATE, formData(validInput)),
    ).rejects.toThrow(
      redirectedTo(`${APP_ROUTES.login}?status=${LOGIN_STATUS.confirmEmail}`),
    );

    expect(signOut).not.toHaveBeenCalled();
  });

  it("セッションが発行された場合は破棄してからログイン画面へ送る", async () => {
    // 仕様上、登録直後は改めてログインさせるため自動ログイン状態にしない。
    signUp.mockResolvedValue({
      data: { session: { access_token: "token" } },
      error: null,
    });

    await expect(
      signUpAction(SIGN_UP_INITIAL_STATE, formData(validInput)),
    ).rejects.toThrow(
      redirectedTo(`${APP_ROUTES.login}?status=${LOGIN_STATUS.registered}`),
    );

    expect(signOut).toHaveBeenCalledOnce();
  });

  it("登録に失敗したらフォーム全体のエラーとして返す", async () => {
    signUp.mockResolvedValue({
      data: { session: null },
      error: new AuthError("Email exists", 400, "email_exists"),
    });

    const state = await signUpAction(
      SIGN_UP_INITIAL_STATE,
      formData(validInput),
    );

    expect(state.formError).toBe("このメールアドレスは既に登録されています。");
    expect(state.values).toEqual({
      email: "you@example.com",
      userName: "yamano",
      inviteCode: "TOZANBU",
    });
  });
});

describe("signOutAction", () => {
  it("サインアウトしてログイン画面へ送る", async () => {
    await expect(signOutAction()).rejects.toThrow(
      redirectedTo(`${APP_ROUTES.login}?status=${LOGIN_STATUS.signedOut}`),
    );

    expect(signOut).toHaveBeenCalledOnce();
  });
});
