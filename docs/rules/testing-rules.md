# テストの方針

この文書は、どのテストをどの層に書くかを判断できるようにするためのルールです。MauFinでテストを書く人は、「層の選び方」まで読んでください。実行方法やツールの設定を確認したいときは、後半の各節を参照してください。

## テストはピラミッド型に積む

下の層ほど数を多く、上の層ほど数を少なく保ちます。上の層は実行が遅く、壊れやすく、失敗したときに原因を特定しにくいためです。

| 層 | ツール | 実行環境 | 置き場所 | 目安 |
| --- | --- | --- | --- | --- |
| 単体 | Vitest | node | `src/**/*.test.ts` | 最も多い |
| 結合 | Vitest | node / jsdom | `src/**/*.test.ts(x)` | 中くらい |
| E2E | Playwright | 実ブラウザ | `e2e/**/*.spec.ts` | 最も少ない |

単体と結合はファイルの置き場所では分けず、対象のモジュールの隣に置きます。分かれているのは実行環境（`vitest.config.mts` の `projects`）で、DOMを使うものだけが jsdom で動きます。

## 層の選び方

**下の層で書けるものを上の層に書かない。** 同じことを二重に検証すると、実行時間が延びるだけで、守れる範囲は広がりません。

### 単体に書くもの

入力に対して出力が決まる処理。副作用も外部依存もないもの。

- 検索条件の解釈とURLへの変換（`src/lib/mountains/criteria.ts`）
- 表示用の整形（`src/lib/mountains/format.ts`）
- 入力値の検証（`src/lib/auth/validation.ts`）
- エラーコードと文言の対応（`src/lib/auth/messages.ts`）
- 選択肢の定義と型ガード（`src/config/mountains.ts`）

### 結合に書くもの

複数のモジュールがつながって初めて意味を持つもの。外部サービスはスタブに差し替えます。

- Supabaseへ発行する絞り込みの内容（`src/lib/mountains/search.ts`）
- Route Handlerの入出力（`src/app/api/mountains/route.ts`）
- Server Actionの分岐と遷移先（`src/lib/auth/actions.ts`）
- コンポーネントの構成と操作（`src/components/**`）

Supabaseは`vi.mock("@/lib/supabase/server", ...)`で差し替えます。こうすると`@/config/supabase`が評価されないため、テストに接続情報が要りません。

### E2Eに書くもの

**下の層では原理的に再現できないものだけ**を書きます。

- `proxy.ts`による認証の振り分け（ミドルウェアと実際のCookie）
- Server Componentの描画（VitestはServer Componentを描画できない）
- 実際のSupabaseのデータとつながっていること
- `next/form`によるGET遷移とURLの変化
- レイアウトと位置の計算（jsdomは大きさを計算しない）

最後の項目は軽視できません。プルダウンの中身が背景からはみ出す不具合は、型チェックもjsdomのテストも通り抜けました。**見た目の破綻はE2Eでしか捕まりません。**

### E2Eに書かないもの

- 文言や整形の細かな差異（単体で足りる）
- フォームの項目構成やname属性（結合で足りる）
- 並び替えや絞り込みの規則そのもの（単体で足りる）
- ログアウト（`signOutAction`の結合テストで担保する。Supabaseの`signOut()`は既定で全端末のトークンを失効させるため、E2Eで実行すると他のテストが共有しているログイン状態まで壊れる）

## 実行方法

```bash
pnpm test            # 単体と結合（Vitest）
pnpm test:watch      # 変更を監視しながら実行
pnpm test:unit       # node環境のみ
pnpm test:component  # jsdom環境のみ
pnpm e2e             # E2E（Playwright）
pnpm verify          # lint → typecheck → 単体・結合 をまとめて実行
```

E2Eは開発サーバーを必要とします。起動済みであればそれを使い、無ければ`pnpm dev`を自動で立ち上げます。

## E2Eはログイン状態を使い回す

`proxy.ts`が全ページを認証で保護しているため、E2Eはログインを1回だけ実行し、Cookieを`e2e/.auth/user.json`へ保存して各テストで読み込みます。テストごとにログインし直すと、その分だけ実行時間とSupabaseへのリクエストが増えるためです。

プロジェクトは認証状態で3つに分かれています。

| プロジェクト | 置き場所 | ログイン状態 |
| --- | --- | --- |
| `setup` | `e2e/auth.setup.ts` | ログインしてCookieを保存する |
| `guest` | `e2e/guest/` | 未ログイン。`setup`を待たないので並行して走る |
| `authenticated` | `e2e/authenticated/` | 保存したCookieを読み込む |

未ログインの検証は`e2e/guest/`へ置きます。`authenticated`側に置くとログイン状態が邪魔をします。

### テスト用アカウントの設定

`authenticated`プロジェクトには、テスト専用のアカウントが必要です。`.env.local`（git管理外）に設定します。

```
TEST_USER_EMAIL=<テスト用アカウントのメールアドレス>
TEST_USER_PASSWORD=<パスワード>
```

未設定の場合、`setup`が理由を添えて失敗します。`guest`プロジェクトは認証情報が無くても動くため、`pnpm exec playwright test --project=guest`だけなら設定不要です。

本番と共用のアカウントは使わないでください。テストはデータを書き換える可能性があります。

## jsdomに無いブラウザAPIは`vitest.setup.ts`で補う

react-ariaは`ResizeObserver`や`scrollIntoView`を使いますが、jsdomには実装がありません。呼び出しが失敗しないだけのスタブを`vitest.setup.ts`に置いています。

これらは位置や大きさの計算に関わるものです。**スタブで代用している以上、jsdomのテストでレイアウトを検証してはいけません。** レイアウトはE2Eの担当です。

## 判断に迷った場合

どの層に書くべきか判断できない場合は、「この不具合は下の層で捕まえられるか」を先に考えてください。捕まえられるなら下の層に書きます。捕まえられない理由を説明できるときだけ、上の層に書きます。
