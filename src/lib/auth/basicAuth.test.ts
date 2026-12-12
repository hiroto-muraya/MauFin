import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { checkBasicAuth } from "./basicAuth";

const CREDENTIALS_ENV = {
  BASIC_AUTH_USER: "maufin",
  BASIC_AUTH_SECRET_KEY: "s3cret:pass",
};

function createRequest(authorization?: string): NextRequest {
  return new NextRequest("https://example.test/", {
    headers: authorization ? { authorization } : {},
  });
}

function basic(user: string, password: string): string {
  return `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`;
}

describe("checkBasicAuth", () => {
  describe("認証情報が設定されている場合", () => {
    it("正しい資格情報なら通過する(null)", () => {
      const result = checkBasicAuth(
        createRequest(basic("maufin", "s3cret:pass")),
        CREDENTIALS_ENV,
      );

      expect(result).toBeNull();
    });

    it("Authorizationヘッダーが無ければ401とWWW-Authenticateを返す", () => {
      const result = checkBasicAuth(createRequest(), CREDENTIALS_ENV);

      expect(result?.status).toBe(401);
      expect(result?.headers.get("WWW-Authenticate")).toContain("Basic");
      expect(result?.headers.get("Cache-Control")).toBe("no-store");
    });

    it("パスワードが違えば401", () => {
      const result = checkBasicAuth(
        createRequest(basic("maufin", "wrong")),
        CREDENTIALS_ENV,
      );

      expect(result?.status).toBe(401);
    });

    it("ユーザー名が違えば401", () => {
      const result = checkBasicAuth(
        createRequest(basic("other", "s3cret:pass")),
        CREDENTIALS_ENV,
      );

      expect(result?.status).toBe(401);
    });

    it("Basic以外のスキームは401", () => {
      const result = checkBasicAuth(
        createRequest("Bearer token"),
        CREDENTIALS_ENV,
      );

      expect(result?.status).toBe(401);
    });

    it("コロンが無い資格情報は401", () => {
      const result = checkBasicAuth(
        createRequest(`Basic ${Buffer.from("nocolon").toString("base64")}`),
        CREDENTIALS_ENV,
      );

      expect(result?.status).toBe(401);
    });

    it("BASIC_AUTH_DISABLED が true 以外(false / 1 / TRUE)なら無効化されない", () => {
      for (const value of ["false", "1", "TRUE", ""]) {
        const result = checkBasicAuth(createRequest(), {
          ...CREDENTIALS_ENV,
          BASIC_AUTH_DISABLED: value,
        });

        expect(result?.status).toBe(401);
      }
    });
  });

  describe("認証情報が未設定の場合(fail-closed)", () => {
    it("どちらも未設定なら500", () => {
      const result = checkBasicAuth(createRequest(), {});

      expect(result?.status).toBe(500);
    });

    it("パスワードだけ未設定でも500", () => {
      const result = checkBasicAuth(createRequest(), {
        BASIC_AUTH_USER: "maufin",
      });

      expect(result?.status).toBe(500);
    });

    it("BASIC_AUTH_DISABLED が true 以外なら、未設定でも500のまま", () => {
      const result = checkBasicAuth(createRequest(), {
        BASIC_AUTH_DISABLED: "yes",
      });

      expect(result?.status).toBe(500);
    });
  });

  describe("BASIC_AUTH_DISABLED=true の場合(本番サイト)", () => {
    it("認証情報が未設定でも通過する", () => {
      const result = checkBasicAuth(createRequest(), {
        BASIC_AUTH_DISABLED: "true",
      });

      expect(result).toBeNull();
    });

    it("認証情報が設定されていても、ヘッダー無しで通過する", () => {
      const result = checkBasicAuth(createRequest(), {
        ...CREDENTIALS_ENV,
        BASIC_AUTH_DISABLED: "true",
      });

      expect(result).toBeNull();
    });
  });
});
