# アイコンの方針

この文書は、アイコンを使う・足す・配色を変えるときの判断基準をまとめたものです。ボタンにアイコンを付ける人は「使い方」まで読んでください。アイコンを追加したくなったら「アイコンを足す」を、配色を変えたくなったら「配色を変える」を参照してください。

## 2色を重ねた幾何図形で描く

ロゴと同じ表現をアプリ全体へ広げるため、アイコンは次の作りに統一します。

- **main色**：輪郭と主役の面。文字色と揃えるため、どの背景でも形が読める。
- **sub色**：main色に重ねる面。重なった部分が第3の色になり、奥行きが出る。

面は必ず半透明で塗ります。不透明にすると重なりが消え、この表現そのものが成り立ちません。線はmain色で描き、線幅は全アイコン共通です。

座標系は42四方（`ICON_VIEW_BOX`）で、この値は表示サイズに関わらず変わりません。

## 使い方

ボタンとリンクは `icon` を渡すだけで、見た目に合った大きさのアイコンが先頭に付きます。

```tsx
<AppButton type="submit" icon="search">検索</AppButton>
<AppLink href={APP_ROUTES.myPage} variant="headerAction" icon="person">マイページ</AppLink>
```

複雑な並びで使いたい場合は `AppIcon` を直接置きます。

```tsx
<AppIcon name="mountain" size="xl" />
```

プルダウンとラジオは、項目名の前にアイコンを置けます。

```tsx
<AppSelect name={SEARCH_FIELD.region} label="地域" icon="region" options={REGION_OPTIONS} />
```

### アイコンは読み上げに乗せない

`AppIcon` は既定で `aria-hidden` になります。隣にラベルの文字があるため、アイコンまで読み上げると「検索 検索」のように重複するためです。

文字を持たない操作にだけ `label` を渡します。渡したときだけ画像として読み上げられます。

## アイコンを足す

`src/components/icons/registry.ts` に形を追加します。色は書かず、`fill` にどちらの層かを、`stroke` に輪郭の有無を指定します。

```ts
mountain: [
  { shape: "path", d: "M21 13L38 30H4L14 18L17 21L21 13Z", fill: "main", stroke: true },
  { shape: "path", d: "M20 28H8L14 21L20 28Z", fill: "sub" },
],
```

`mountain` の稜線は `plan`・`height`・`dayTrip` でも使い回しています。山を含むアイコンを足すときは、新しく引き直さずこのかたちを流用してください。輪郭が揃っていないと、並べたときに別の絵に見えます。

追加したら名前は自動で `AppIconName` に入るため、登録以外の作業は要りません。

守ること。破ると `registry.test.ts` が落ちます。

- **main色とsub色の両方を使う**。片方だけのアイコンは、このアイコン群の表現から外れます。
- **輪郭を持つ形は 2〜40 に収める**。線は形の外側へ線幅の半分だけ広がるため、40を超えると端が切り落とされます。
- **16pxでも形が分かること**。チップやヘッダーでは16pxで表示されます。要素を詰め込むと潰れます。

## 配色を変える

`src/config/theme.ts` の `APP_ICON_THEME` を書き換えると、アプリ内のアイコンの配色が一斉に変わります。値はCSS変数として `<html>` に流し込まれ、各アイコンはそれを参照するだけです。

```ts
export const APP_ICON_THEME = {
  colorMain: APP_COLORS.contentInverse,
  colorSub: APP_COLORS.iconAccent,
  fillOpacity: 0.5,
  strokeWidth: 4,
  fillOpacityHover: 0.8,
  hoverScale: 1.08,
  motionShift: 3,
  motionDuration: "220ms",
  motionEase: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;
```

sub色を選ぶときは、**アプリのどの背景よりも明るいか暗いか**を確認してください。ブランド色をそのまま使うと `bg-brand` や `bg-action-primary` の上で背景に溶け、重なりが見えなくなります。

1つのアイコンだけ配色を変えたい場合は `colors` を渡します。CSS変数をそのアイコンの中だけ上書きするため、共通設定には影響しません。

```tsx
<AppIcon name="search" colors={{ sub: "#ff9d8f" }} />
```

## ホバーで動かす

押せる要素の上にカーソルがあるとき、アイコンは次のように反応します。

**共通の反応**は「sub色が濃くなり、少しだけ大きくなる」。半透明の2色が重なるという表現そのものを強めるので、どのアイコンに付けても意味が通ります。

**絵の意味に沿う動き**だけを追加で持たせます。`src/components/icons/registry.ts` の `ICON_MOTIONS` で割り当て、指定しなければ共通の反応だけになります。

| 動き | 内容 | 対象 |
| --- | --- | --- |
| `lift` | 共通の反応のみ（既定） | 上記以外すべて |
| `forward` | 矢じりが進む向きへ伸びる | `arrowRight` `login` `logout` |
| `down` | 三角が下がる | `caretDown` |
| `spin` | 全体がわずかに回る | `star` |

すべてに固有の動きを与えないでください。画面のあちこちが勝手に動くと、動き自体が操作の手掛かりになりません。

### ホバーの検知はアイコンの外側で行う

動きはすべて `globals.css` が持ち、react-ariaが操作要素へ付ける `data-hovered` / `data-pressed` / `data-focus-visible` を親として拾います。アイコン側でホバーを検知すると、ボタンの余白を触ったときだけ反応しない、という食い違いが起きます。キーボード操作でも同じ反応が返るよう、`data-focus-visible` も同じ扱いにしています。

### 動きを減らす設定を尊重する

`prefers-reduced-motion: reduce` では、位置・大きさ・角度を変えません。ただし**色の濃さは変えます**。動きではないうえ、ここまで消すとホバーに何も反応が返らなくなるためです。

### 形を動かすときは重なりを保つ

`forward` のように形の一部だけを動かすアイコンは、動いた先でも他の形とつながっている必要があります。`arrowRight` の軸を矢じりへ深く差し込んでいるのはこのためで、差し込みが浅いと、ホバーした瞬間に矢じりだけが千切れて見えます。

## どの層でテストするか

[テストの方針](./testing-rules.md)に従い、次のように分けます。

| 確認したいこと | 層 | 置き場所 |
| --- | --- | --- |
| 形が2色を使い、viewBoxに収まる | 単体 | `src/components/icons/registry.test.ts` |
| 読み上げの扱い、サイズ指定、配色の上書き | 結合 | `src/components/icons/AppIcon.test.tsx` |
| ボタンの読み上げ名が変わらない | 結合 | `src/components/ui/AppButton.test.tsx` |
| 動きの割り当て | 結合 | `src/components/icons/AppIcon.test.tsx` |
| CSS変数が解決され、実際にその色で塗られる | E2E | `e2e/authenticated/icons.spec.ts` |
| ボタンからはみ出さず、ラベルと高さが揃う | E2E | 同上 |
| ホバーで実際に動く。動きを減らす設定では動かない | E2E | 同上 |

色と位置はjsdomでは計算されません。**見た目の破綻はE2Eでしか捕まりません。**
