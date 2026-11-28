---
title: "フロントエンド"
description: "React、Vue、Angular、サーバーテンプレートを ERB、Turbo、Stimulus、daisyUI に対応づける方法。"
---

# フロントエンド

HTML はサーバーがレンダリングし、Turbo が SPA のような操作感を与え、Stimulus が小さな振る舞いを加え、
daisyUI がコンポーネントを提供します。リプレイはページを表示テキストで比較するので、コンテンツと
フローはすべて残してください。マークアップは自由です。

## セットアップ (大部分は front-door が行います)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` と `daisyui-theme.mjs` はその隣に置かれます (daisyUI のリリースからダウンロードしたもので、
  Tailwind のスタンドアロン CLI が Node なしで読み込みます)。ビューを編集している間は `bin/dev`
  (または `bin/rails tailwindcss:watch`) を実行しておきます。
- テーマ: レイアウトに `<html data-theme="light">` を指定します。テーマ切り替えは、
  `document.documentElement.dataset.theme` を設定して cookie に保存する Stimulus コントローラーです。
- レイアウト: 元のアプリのリンクを並べた daisyUI の `navbar` (サイドナビゲーションなら `drawer`)、
  `container mx-auto p-4` を指定した `main`、`alert alert-success` / `alert-error` で表示する
  フラッシュメッセージ。

## 対応表

| 元のアプリ | Rails |
|---|---|
| ページ / ルートコンポーネント (React、Vue、Angular、Svelte、Next.js のページ) | コントローラーアクション + `app/views/<resource>/<action>.html.erb` |
| 再利用可能なコンポーネント (`<ProductCard>`) | パーシャル `_product_card.html.erb` (ロジック付きで繰り返し使うようになったら ViewComponent) |
| Props | パーシャルのローカル変数: `render "product_card", product: p` |
| クライアントルーターのリンク (`<Link>`、`router.push`) | `link_to` / `button_to`。SPA 的な遷移は Turbo Drive が担当 |
| UI 専用の状態 (開閉、タブ、トグル) 用の `useState` / `ref` | `static values` と `targets` を持つ Stimulus コントローラー |
| 取得してからレンダリング (`useEffect(fetch)`、SWR、React Query) | サーバーでレンダリング。遅延させる部分は `<turbo-frame src=... loading="lazy">` |
| クライアント側で送信するフォーム + JSON API | `form_with model:`。エラー時は `status: :unprocessable_entity` で再レンダリング |
| 楽観的更新 / ライブリスト | Turbo Stream レスポンス (`turbo_stream.append/replace/remove`) |
| WebSocket / ポーリングによる更新 | `turbo_stream_from @room` + モデルの `broadcasts_to` (Action Cable) |
| モーダル | Stimulus コントローラーで開く daisyUI の `modal` (`<dialog>`)。中身は `turbo-frame id="modal"` に置く |
| 無限スクロール / 「さらに読み込む」 | 次のページ用に `loading="lazy"` を付けた Turbo Frame |
| デバウンス付きのインクリメンタルサーチ | 300 ms 後にフォームを送信する Stimulus コントローラー。結果は Turbo Frame に表示 |
| クライアント側バリデーション (zod、yup) | ActiveModel のバリデーション、HTML5 の `required`/`pattern`、daisyUI の `validator` クラス |
| CSS modules / styled-components / Bootstrap のクラス | Tailwind のユーティリティ + daisyUI のコンポーネント |
| グローバルストア (Redux、Pinia、Context) | サーバーがストア。ユーザーごとの状態はセッション、コントローラー間の UI は Stimulus の outlets |
| i18n の文字列 | `config/locales/*.yml` + `t(".key")` |
| サーバーテンプレート (Jinja、Thymeleaf、Blade、EJS、Razor、Go templates) | ERB: `{{ x }}` -> `<%= x %>`、`{% for %}` -> `<% each do %>`、blocks/sections -> `content_for` / `yield`、includes -> パーシャル |

## よく使う daisyUI コンポーネント

`btn` (`btn-primary`、`btn-ghost`、`btn-sm`)、`card` (`card-body`、`card-title`、`card-actions`)、
`navbar`、`menu`、`drawer`、`table` (`table-zebra`)、`badge`、`alert`、`modal`、`tabs`、`dropdown`、
`fieldset` + `label` と組み合わせる `input`/`select`/`textarea` (daisyUI 5)、ボタンのグループや
ページネーションには `join`、ダッシュボードには `stat`、ウィザードには `steps`、フラッシュには `toast`、
遅延フレームには `skeleton` と `loading`。

## ルール

- URL、ページタイトル (`content_for :title`)、見出し、ラベル、ボタンのテキスト、テーブルの列、
  空の状態は元のアプリと同じにします。リプレイがテキストをチェックします。
- ADR で別の指定がない限り、フォームは同じパスへ同じフィールド名で送信します。記録済みの POST
  ケースが引き続き動くよう、`name` 属性を保ってください。
- 元のアプリが初回読み込みで表示していたものはすべてサーバーでレンダリングします。遅延フレームに
  するのは、元のアプリで遅延読み込みだったものだけです。
- アクセシビリティ: 本物の `<button>`/`<a>`、`<label for>`、Turbo Stream のターゲットに `aria-live`、
  モーダルを開いたらフォーカスを移動。daisyUI のコンポーネントは、正しい要素を使えばアクセシブルです。
- インラインの `<script>` は使いません。振る舞いは `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`) に書き、importmap で pin します。
- JavaScript の振る舞いを持つフローごとにシステムテスト (`bin/rails generate system_test`) を用意します。
