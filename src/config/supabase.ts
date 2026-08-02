// Supabaseへのアクセスは Server Component / Server Action / proxy に閉じている。
// クライアント側から誤って読み込んだ場合はビルドエラーにする。
import "server-only";

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Supabase の接続情報が未設定です。.env.local に SUPABASE_URL と SUPABASE_PUBLISHABLE_KEY を設定してください。",
  );
}

export const SUPABASE_CONFIG = {
  url,
  publishableKey,
} as const;
