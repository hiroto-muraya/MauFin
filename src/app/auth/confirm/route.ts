import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { APP_ROUTES } from "@/config/navigation";
import { LOGIN_STATUS } from "@/lib/auth/messages";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const EMAIL_OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && EMAIL_OTP_TYPES.some((type) => type === value);
}

/**
 * 確認メールのリンク先。token_hash を検証してセッションを確立する。
 *
 * Supabase側のメールテンプレートを次のURLに変更しておく必要がある。
 * {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type={{ .EmailActionType }}
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const failureUrl = new URL(APP_ROUTES.login, request.nextUrl.origin);
  failureUrl.searchParams.set("status", LOGIN_STATUS.confirmFailed);

  if (tokenHash === null || !isEmailOtpType(type)) {
    return NextResponse.redirect(failureUrl);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (error !== null) {
    return NextResponse.redirect(failureUrl);
  }

  return NextResponse.redirect(
    new URL(APP_ROUTES.home, request.nextUrl.origin),
  );
}
