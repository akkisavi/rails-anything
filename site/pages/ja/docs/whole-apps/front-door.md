---
title: "フロントドアと wire"
description: "元のアプリの前に Rails を置き、ルートを 1 つずつ移していきます。"
---

# フロントドアと wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` は `rails/` に Rails アプリを作成し、daisyUI を追加し、Rails が担当していないすべての
リクエストを元のアプリ (`RAILS_ANYTHING_ORIGINAL_URL`) へプロキシする小さな Rack ミドルウェアを
インストールします。

**フォールバック率** とは、記録済みケースのうち、まだ元のアプリが応答している割合です。この値は
下がる一方です。

## ルートを wire する

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

メソッドとパスの組ごとに 1 つです (プレフィックスには `ANY /admin/*`)。wire した各ルートには
キルスイッチがあります: `RAILS_ANYTHING_UNIT_<NAME>=original` でそのルートを元のアプリへ戻せます。

各ルートについて、呼び出しているユニット、同じテーブルを使うモデル、同じパス・パラメーター・
ステータスコード・リダイレクト・JSON の形を持つコントローラーアクション、最後にビューの順に移植します。
それを wire したら、`app replay` が再び 100% になり、フォールバック率が下がっていなければなりません。

## CLI ツール

CLI のフロントドアは `rails/bin/<name>` です。`app wire <repo> <unit> --command
<name>` で wire したコマンドは Rails で実行され、それ以外の呼び出しはすべて元のアプリを exec します。

## ステータス

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```
