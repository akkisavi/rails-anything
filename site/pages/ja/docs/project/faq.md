---
title: "FAQ"
description: "Rails Anything についてよくある質問。"
---

# FAQ

## コードを翻訳してくれますか?

いいえ。Ruby を書くのはあなたのコーディングエージェントです。Rails Anything は元のアプリの動作を記録し、
Rails のフロントドアの背後でアプリを動かし続け、各部分が一致したかどうかを伝えます。

## 元のアプリは変更されますか?

いいえ。書き出されるものはすべて `<repo>/rails/` に置かれます。`--from-tests` はテストの実行中だけ
ソースファイルを計装し、終了後にバイト単位で元に戻します。

## 自分のアプリで実行しても安全ですか?

記録は元のアプリの実際のコードを実行します。コピー上で、テスト用データベースを使って作業してください
(`--db-reset`)。本番データには絶対に向けないでください。

## なぜ Rails、Hotwire、daisyUI なのですか?

これらがデフォルトの移行先スタックです。Turbo と Stimulus を使ったサーバーレンダリングの HTML に、
Tailwind と daisyUI でスタイルを付けます。ADR で別のものを選ぶこともできます。

## アイデアの元は何ですか?

Rails Anything は、Erkam Yaman 氏の [rust-anything](https://github.com/erkamyaman/rust-anything) に
着想を得ています。これは同じ方法でアプリを Rust へ移行するツールです。Rust へコードを移すなら、
そちらを使ってください。
