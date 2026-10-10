# MauFin

Next.js (App Router) + Supabase + Tailwind CSS のアプリケーション。パッケージマネージャは pnpm。

## よく使うコマンド

- `pnpm dev` — 開発サーバー起動
- `pnpm verify` — lint + typecheck + test を一括実行（コミット前に推奨）
- `pnpm lint` / `pnpm format` — Biome によるチェック / フォーマット
- `pnpm test` — Vitest（unit / component）
- `pnpm e2e` — Playwright

## 開発ルール

- デフォルトブランチは `develop`。PR は `develop` 向けに作成する。
- コミットメッセージは日本語（例: `feat: ...`, `fix: ...`, `test: ...`）。
