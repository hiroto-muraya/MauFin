import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthenticatedUser = {
  id: string;
  email: string | null;
  /** 新規登録時に `user_metadata.user_name` として保存した表示名。 */
  userName: string | null;
};

/**
 * Server Component からログイン中のユーザーを取得する。
 * `getSession()` は Cookie の内容をそのまま返すため、検証を伴う `getClaims()` を使う。
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();

  if (data === null) {
    return null;
  }

  const { claims } = data;
  const userName = claims.user_metadata?.user_name;

  return {
    id: claims.sub,
    email: claims.email ?? null,
    userName:
      typeof userName === "string" && userName.length > 0 ? userName : null,
  };
}
