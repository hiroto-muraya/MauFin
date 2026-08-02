/**
 * Supabase への接続情報。
 * `NEXT_PUBLIC_` 接頭辞の値はビルド時にバンドルへ埋め込まれるため、
 * 参照は `process.env.NEXT_PUBLIC_XXX` のリテラル形式のまま書く必要がある。
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Supabase の接続情報が未設定です。.env.local に NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY を設定してください。",
  );
}

export const SUPABASE_CONFIG = {
  url,
  publishableKey,
} as const;
