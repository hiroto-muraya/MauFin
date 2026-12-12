import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  APP_ROUTES,
  GUEST_ONLY_ROUTE_PREFIXES,
  matchesRoutePrefix,
  PUBLIC_ROUTE_PREFIXES,
} from "@/config/navigation";
import { SUPABASE_CONFIG } from "@/config/supabase";
import { checkBasicAuth } from "@/lib/auth/basicAuth";

/**
 * 全リクエストの前段でSupabaseのアクセストークンを更新し、認証状態に応じて遷移先を振り分ける。
 * Server Component は Cookie を書き込めないため、トークンの更新はここでのみ行う。
 */
export async function proxy(request: NextRequest) {
  // Basic認証(BASIC_AUTH_DISABLED=true の環境では何もしない)
  const basicAuthResponse = checkBasicAuth(request, process.env);
  if (basicAuthResponse) {
    return basicAuthResponse;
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
