import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  APP_ROUTES,
  GUEST_ONLY_ROUTE_PREFIXES,
  matchesRoutePrefix,
  PUBLIC_ROUTE_PREFIXES,
} from "@/config/navigation";
import { SUPABASE_CONFIG } from "@/config/supabase";
import { timingSafeEqual } from "node:crypto";

function safeCompare(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  return (
    aBuffer.length === bBuffer.length &&
    timingSafeEqual(aBuffer, bBuffer)
  );
}

/**
 * 全リクエストの前段でSupabaseのアクセストークンを更新し、認証状態に応じて遷移先を振り分ける。
 * Server Component は Cookie を書き込めないため、トークンの更新はここでのみ行う。
 */
export async function proxy(request: NextRequest) {

      // Basic認証
      // Basic認証消す場合、netlifyの環境変数(SECRETS_SCAN_ENABLED)を削除する必要有り
      const expectedUser = process.env.BASIC_AUTH_USER;
      const expectedPassword = process.env.BASIC_AUTH_SECRET_KEY;

      // 環境変数の設定漏れがあればアクセスを許可しない
      if (!expectedUser || !expectedPassword) {
        return new NextResponse("Basic authentication is not configured", {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        });
      }

      const authorization = request.headers.get("authorization");
      let isBasicAuthenticated = false;

      if (authorization?.startsWith("Basic ")) {
        const decoded = Buffer.from(
          authorization.slice("Basic ".length),
          "base64",
        ).toString("utf8");

        const separator = decoded.indexOf(":");

        if (separator !== -1) {
          const user = decoded.slice(0, separator);
          const password = decoded.slice(separator + 1);

          isBasicAuthenticated =
            safeCompare(user, expectedUser) &&
            safeCompare(password, expectedPassword);
        }
      }

      if (!isBasicAuthenticated) {
        return new NextResponse("Authentication required", {
          status: 401,
          headers: {
            "WWW-Authenticate": 'Basic realm="MauFin", charset="UTF-8"',
            "Cache-Control": "no-store",
          },
        });
      }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          response = NextResponse.next({ request });

          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          // 認証Cookieを含むレスポンスがCDNにキャッシュされると、
          // 他人のセッションが配信されうるためキャッシュ抑止ヘッダーを引き継ぐ。
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        },
      },
    },
  );

  // getClaims() はアクセストークンを検証したうえで、期限が近ければセッションを更新する。
  // Cookie の中身をそのまま信用する getSession() は認可判定に使わない。
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = data !== null;

  const { pathname } = request.nextUrl;

  if (
    !isAuthenticated &&
    !matchesRoutePrefix(pathname, PUBLIC_ROUTE_PREFIXES)
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = APP_ROUTES.login;
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (
    isAuthenticated &&
    matchesRoutePrefix(pathname, GUEST_ONLY_ROUTE_PREFIXES)
  ) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = APP_ROUTES.home;
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * 静的ファイルと画像最適化を除く全パス。
     * Server Action は呼び出し元ルートへのPOSTとして扱われるため、
     * この matcher から外れた経路では認証チェックが効かない点に注意する。
     */
    "/((?!_next/static|_next/image|favicon.ico|apple-icon.png|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
