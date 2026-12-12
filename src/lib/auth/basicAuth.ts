import { timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";

type BasicAuthEnv = Record<string, string | undefined>;

function safeCompare(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  return aBuffer.length === bBuffer.length && timingSafeEqual(aBuffer, bBuffer);
}

/**
 * サイト全体のBasic認証を検証する。
 *
 * - `BASIC_AUTH_DISABLED` が文字列 "true" のときだけ、認証をスキップする(本番サイト用)。
 *   それ以外の値や未設定では無効化されない。
 * - 無効化されていないのに `BASIC_AUTH_USER` / `BASIC_AUTH_SECRET_KEY` が未設定なら、
 *   無認証で公開されないよう 500 を返す(fail-closed)。
 *
 * @returns 通過してよい場合は null。拒否する場合は返すべきレスポンス。
 */
export function checkBasicAuth(
  request: NextRequest,
  env: BasicAuthEnv,
): NextResponse | null {
  if (env.BASIC_AUTH_DISABLED === "true") {
    return null;
  }

  const expectedUser = env.BASIC_AUTH_USER;
  const expectedPassword = env.BASIC_AUTH_SECRET_KEY;

  // 環境変数の設定漏れがあればアクセスを許可しない
  if (!expectedUser || !expectedPassword) {
    return new NextResponse("Basic authentication is not configured", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const authorization = request.headers.get("authorization");

  if (authorization?.startsWith("Basic ")) {
    const decoded = Buffer.from(
      authorization.slice("Basic ".length),
      "base64",
    ).toString("utf8");

    const separator = decoded.indexOf(":");

    if (separator !== -1) {
      const user = decoded.slice(0, separator);
      const password = decoded.slice(separator + 1);

      if (
        safeCompare(user, expectedUser) &&
        safeCompare(password, expectedPassword)
      ) {
        return null;
      }
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="MauFin", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}
