---
title: "記録とリプレイ"
description: "すべての HTTP リクエストの応答を副作用も含めて記録し、Rails 経由でリプレイします。"
---

# 記録とリプレイ

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

起動コマンドは `PORT` を読むか、`{port}` を使います (ポートが固定なら `--port`)。パラメーターのない
GET ルートはコードから検出されます。それ以外はすべて `inputs.jsonl` から読み込まれます
(1 行に `{"name", "method", "path", "headers", "body"}`)。

各ケースはステータス、リダイレクト、JSON、ページテキストを保存します。**すべての GET は 2 回実行されます**。
実行ごとに変わる値は `[..]` ワイルドカードになります。

## 副作用

カードへの課金や領収書の送信を忘れた移植版は、失敗しなければなりません。

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` は、アプリ自身の設定を、すべての呼び出しを記録するローカルの代替サーバーに
向けます。種類は `http`、`smtp`、`smtp_host`、`smtp_port` です。`--db-dump` は GET 以外のリクエストの
たびに実行され、その行もケースの一部になります。リプレイでは Rails アプリにも同じ変数が設定されるので、
Rails アプリもそれを読む必要があります。

## CLI アプリ

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

呼び出しを `cli.jsonl` に列挙します (`{"name", "args": [...], "stdin", "env"}`)。それぞれがリポジトリの
使い捨てコピーで 2 回実行され、終了コード、stdout、stderr、書き出したファイルがケースになります。

## リプレイ

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

ページは表示テキストで比較されるので、マークアップは新しくなっても、見出し、ラベル、価格、空の状態は
すべて残っていなければなりません。JSON は完全に一致する必要があります。
