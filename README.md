# MauFin

MauFinは、山の検索、登山計画の作成、登山記録の管理を行うためのWebアプリケーションです。

現在はNext.jsの基盤部分のみを実装しており、トップページに「MauFin」と表示します。画面や機能の詳細は[仕様書](docs/spec/maufin_spec_1.md)を参照してください。

## 技術スタック

- Next.js
- React
- TypeScript
- Tailwind CSS
- Turbopack
- Biome
- Supabase（DB・認証認可として導入予定）

## セットアップ

Node.js 20.9以上とpnpmが必要です。

```bash
pnpm install
pnpm dev
```

起動後、[https://localhost:3000](https://localhost:3000)を開いてください。開発サーバーはローカルの自己署名証明書を使用するため、初回起動時に証明書の生成・信頼設定が行われる場合があります。

## 開発ルール

コミットメッセージとブランチ名の命名規則は、[コミットメッセージとブランチ名のルール](docs/rules/git-rules.md)に定めています。開発を始める前に確認してください。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `pnpm dev` | HTTPSとTurbopackを使用して開発サーバーを起動します |
| `pnpm build` | Turbopackを使用して本番ビルドを作成します |
| `pnpm start` | ビルド済みのアプリを本番モードで起動します |
| `pnpm lint` | Biomeでコードを検査します |
| `pnpm format` | Biomeでコードをフォーマットします |
| `pnpm typecheck` | TypeScriptの型を検査します |
