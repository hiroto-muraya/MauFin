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

# MauFin(マウフィン)プロジェクト引き継ぎメモ(村谷)

このファイルはプロジェクトのルート(`package.json` と同じ階層)に置く。これまでチャットで進めてきた内容をまとめたもの。実装前に必ず読むこと。

## 1. プロジェクト概要

- 登山の「検索 → 計画 → 計画書(PDF)→ 記録」を行う日本語Webアプリ
- 担当分担: **バックエンドAPI = 村谷(hiroto-muraya)**、**フロント = Aoshi Goto**
- 技術: Next.js(App Router, TypeScript)/ Supabase(PostgreSQL・Auth・Storage・RLS)/ Tailwind CSS / Biome / pnpm
- 以前はJava(Spring Boot)構成だったが廃止済み。`src/main/java` や `target` が残っていても使わない
- 画面の流れ: ログイン → 新規登録 → トップ → 検索 → 山一覧 → 山詳細 → 登山計画 → 登山計画書(PDF)/ 登山記録 / マイページ。**全機能ログイン必須**

## 2. 進め方のルール(重要)

- **仕様と既存DBスキーマが正**。確定していない機能や、先回りした設計は足さない(例: 緊急連絡先の正規化、候補→計画の外部キー追加は却下済み)
- 一度に進めるタスクは1つ。着手前に方針を短く共有し、迷う点は聞く
- 新しい作業は `develop` から `feature-<機能名>-api` を切る(Git-flow)。例: `feature-mypage-api`
- **コミット・プッシュ・PR作成は、必ずユーザーに確認してから行う**
- コミット前に `git status` を確認。`.idea/` `target/` `.next/` `.env.local` `cookies.txt` は絶対にコミットしない(`.gitignore` 要確認)
- 作業開始時は、まず `git branch` / `git status` / 該当ファイルの有無を確認して現状を把握する(ブランチ未マージで「あるはずのファイルが無い」ことが過去にあった)
- APIキー・パスワードを出力やファイルに書き出さない
- 手順を案内するときは、まだ作っていないファイルや未実施の手順を前提にしない

## 3. 命名・コード規約

- **リクエスト/レスポンスのキーは snake_case**(DBカラムに合わせる)。camelCase は使わない
  - 共有された仕様書のレスポンス例は camelCase だが、既存実装に合わせて snake_case で実装する合意済み
  - ID類は既存APIと同様、DBの数値のまま返す
- Supabaseサーバークライアントは **`createSupabaseServerClient` を `@/lib/supabase/server` から import**
  - `createClient` や `@/utils/supabase/server` は使わない(過去に何度もこの誤りでエラーになった)
- Route Handler の定型
  - `const supabase = await createSupabaseServerClient()` → `supabase.auth.getUser()` で未ログインなら `401 { error: '未ログインです' }`
  - 動的ルートの `params` は `Promise` で受け取り `await params`(Next.js 16)
  - ID不正は400、対象なしは404、重複は409、作成成功は201、DBエラーは500 `{ error: error.message }`
  - エラーメッセージは日本語
- 環境変数名の食い違い(要すり合わせ): Aoshi側は `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY`、村谷側は `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`。`.env.local` には現状両方書いてある。値は `.env.local` を参照(URLの末尾に `/rest/v1/` を付けないこと)

## 4. 認証とテスト方法の注意

- ログイン・新規登録・ログアウトは **Aoshiが Server Actions(`src/lib/auth/actions.ts` の `signInAction` 等)で実装済み**。`/api/login` 等のAPIは作らない・使わない
- 認証チェックは `src/proxy.ts`(`middleware.ts` ではない)。`PUBLIC_ROUTE_PREFIXES`(`/login` `/signup` `/auth`)以外は未ログインだと `/login` にリダイレクトされる
- **proxy.ts は Cookie のセッションしか見ない**。`curl` や `Authorization: Bearer` ヘッダーではAPIを叩けない(すべて `/login` に飛ぶ)
- 動作確認は「ブラウザでログイン済みの状態から、Console の `fetch(..., { credentials: 'include' })` で叩く」方式で行う(村谷はHTMLテストページを作るのを嫌う)
- 開発サーバーは `pnpm dev`(https://localhost:3000、自己署名証明書)
- テスト用アカウント: `muraya+test@gmail.com`(パスワードは村谷に確認)
- route を追加・import を直した直後に反映されないときは `rm -rf .next && pnpm dev`

## 5. DBスキーマ(Supabase / PostgreSQL)

認証情報は `auth.users`(Supabase管理)。アプリ側は `profiles` で表示名を持つ。サインアップ時に `handle_new_user` トリガーが `profiles` を自動作成(`user_metadata.user_name` を使用)。

| テーブル               | 主なカラム                                                                                                                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `profiles`             | `id`(uuid, auth.users参照), `user_name`                                                                                                                                                                                                                                        |
| `mountains`            | `id`(bigserial), `name`, `region`, `elevation_m`, `difficulty`(初級/中級/上級), `standard_time_min`, `access_text`, `day_trip_flag`, `image_url`, `map_link`, `description`, `route_text`                                                                                      |
| `mountain_candidates`  | `id`, `user_id`, `mountain_id`, `created_at`                                                                                                                                                                                                                                   |
| `climb_plans`          | `id`, `user_id`, `mountain_id`, `planned_date`, `route_text`, `accommodation_flag`, `accommodation_place`, `members`, `summit_time`, `descent_time`, `gear_text`, `created_at`                                                                                                 |
| `climb_plan_documents` | `id`, `climb_plan_id`(**UNIQUE**, 計画と1:1), `mountain_name`, `planned_date`, `route_text`, `accommodation_flag`, `accommodation_place`, `members`, `summit_time`, `descent_time`, `gear_text`, `climber_name`, `contact_phone`, `emergency_contact`, `pdf_url`, `created_at` |
| `climb_records`        | `id`, `user_id`, `mountain_name`(自由入力), `climbed_date`, `weather`(晴れ/曇り/雨/雪), `comment`, `created_at`                                                                                                                                                                |
| `climb_record_photos`  | `id`, `climb_record_id`, `image_url`, `uploaded_at`                                                                                                                                                                                                                            |

- 全テーブルRLS有効。「本人のデータだけ参照/追加(一部は更新/削除)可」。`climb_plan_documents` と `climb_record_photos` は親テーブルの `user_id` をEXISTSで確認するポリシー
- `mountains` はRLSなしの公開マスタ(シードデータ10件を投入済み。難易度・標高・日帰り可否のバリエーションあり)
- Storage: 公開バケット `climb-record-photos`。パスは `{user_id}/{uuid}.{ext}`、本人のみアップロード可・誰でも閲覧可
- スキーマ変更が必要になったら、SQL をユーザーに提示して確認を取る(ユーザーが Supabase の SQL Editor で実行する)
- 新規登録は招待制(招待コード必須)。画面は `SIGNUP_ENABLED=true` のときだけ有効で、入口はヘッダー左上のロゴを5回連続タップ(`HeaderLogoLink`)。登録可否の本体は Supabase の Before User Created フック `public.hook_require_invite_code`(コードは `invite_codes` テーブル、回数・期限の制限なし)。セットアップSQLと手順は `docs/db/invite-code.sql`。コードの追加・無効化は SQL Editor で `invite_codes` を insert / delete する
- 無料プランの一時停止対策: `.github/workflows/supabase-keepalive.yml` が毎日1回 `mountains` を1行だけ読む。GitHub の Secrets に `SUPABASE_URL` と `SUPABASE_PUBLISHABLE_KEY` が必要(未設定だとジョブが失敗してメールが届く)

## 6. 実装済みAPI

| API                                      | 内容                                                                                                                                                                                                                                            |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/mountains`                     | 山検索。クエリ: `region` `difficulty` `elevation`(`under1000`/`1000to2000`/`over2000`)`day_trip`(`true`/`false`)`sort`(`name`デフォルト/`elevation`/`difficulty`)。未指定=全件。返却は `{ mountains, count }`。登山予定日は検索条件から外す方針 |
| `GET /api/mountains/[mountainId]`        | 山詳細。DB行をそのまま返す。不正IDは400、なしは404                                                                                                                                                                                              |
| `POST /api/mountains/[mountainId]/plans` | 登山計画登録。登山日必須・過去日不可、ルート未入力は「未定」、宿泊ありなら場所必須、時刻は30分刻み(HH:MM)                                                                                                                                       |
| `POST /api/plans/[planId]/document`      | 登山計画書の新規作成。計画の内容を引き継ぎ(上書き指定可)、氏名・連絡先・緊急連絡先は必須。既存なら409                                                                                                                                           |
| `PUT /api/plans/[planId]/document`       | 登山計画書の更新(404あり)                                                                                                                                                                                                                       |
| `POST /api/records`                      | 登山記録登録。`multipart/form-data`(`mountain_id`(必須。mountainsのid。山名はAPIが保存時に入れる) `climbed_date` `weather` `comment` `photos`複数)。登山日・天候(4択)・写真1枚以上が必須。写真はStorageへ保存し `climb_record_photos` に登録。**写真は3枚・合計4MBまで**(Netlifyのリクエスト本文の上限6MBに合わせた値)、JPEG/PNG/WebP/GIF/HEICのみ。値は `src/config/records.ts`。画面側は、写真を選んだ時点でJPEGへ変換・縮小してから送る(HEICはChrome等で読めないため変換。長辺2048px・1枚約1.3MB以下、Exifは消える。`src/lib/records/photoProcessing.ts`) |

- 登山記録マップ: `/records`(地方選択)→`/records/[region]`(地方の地図、ピン・詳細)。記録の山(`climb_records.mountain_id` → `mountains.region`)から地方を決める。地図は @svg-maps/japan(CC BY 4.0、画面に出典表記が必要)。列追加のSQLは `docs/db/record-mountain-id.sql`(本番反映の前に実行すること)

## 7. 完了済み(2026-11-10時点、村谷が確認)

- **マイページAPI**(仕様書3-7): `GET /api/mypage/candidates`、`DELETE /api/mypage/candidates/{candidateId}`、`GET /api/mypage/plans`、`GET /api/mypage/records`
- **登山計画書のPDF生成**: 一旦できている(実装の詳細は該当コードを確認すること)
- **登山候補追加API** `POST /api/mountains/{mountainId}/candidates`(2026-11-10): リクエストボディなし。ID不正→400、山なし→404、同じ山が自分の候補にすでにある→409、成功→201(作成した行をそのまま返す)
  - 注記: 画面側の「登山候補に追加」ボタンはまだ無い。フロント(Aoshi)とボタン追加のタイミングを合わせること

## 8. 保留中

- なし

## 9. 次にやること(未着手・要相談)

- 登山計画の一覧/詳細/更新/削除など、画面側で必要になるAPI(仕様確定後に着手)
- 環境変数名の統一、管理画面(山データ登録)は未確定
- 本番リリースの設定(Netlifyの環境変数、Supabaseの本番ドメイン、テストデータの削除)
- 上記以外は、ユーザーに確認してから着手する

## 10. 未確定事項(勝手に決めない)

難易度の判定基準 / 一覧の並び順の正式仕様 / 候補の重複扱い / 計画削除時のカスケード / 写真の管理(削除・差し替え)/ マイページのレイアウト / 候補→計画→計画書への格上げ導線 / 管理画面の範囲 / 地図の表示方式
