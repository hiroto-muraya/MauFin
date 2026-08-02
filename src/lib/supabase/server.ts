import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_CONFIG } from "@/config/supabase";

/**
 * Server Component / Server Action / Route Handler から使う Supabase クライアント。
 * リクエストごとに Cookie ストアを読み直すため、使い回さず都度生成する。
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.publishableKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Component からは Cookie を書き込めない。
            // トークンの更新は proxy.ts が担当するため、ここでは無視してよい。
          }
        },
      },
    },
  );
}
