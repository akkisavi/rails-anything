---
title: "Rails Anything とは"
description: "アプリを少しずつ Ruby on Rails へ移行し、各ステップで元のアプリと照合します。"
---

# Rails Anything とは

Rails Anything は、TypeScript、JavaScript、Python、Go、Java/Spring Boot、Kotlin、C#、PHP、Rust、
Swift で書かれたアプリを、Hotwire (Turbo + Stimulus)、Tailwind CSS、daisyUI を使った
**Ruby on Rails 8** へ移行します。移行は 1 つずつ部分ごとに進め、各部分が元のアプリと同じように
動作することを証明します。

Ruby を書くのはあなたのコーディングエージェントです。Rails Anything はエージェントに正解の基準を
与えます。仕様となるのは元のアプリの **記録された動作** であり、そのテストでも、誰かのコードの
読み解きでもありません。

## できること、できないこと

Rails Anything はコードを翻訳しません。エージェントが推測できないものを提供します。

- **計画**: `analyze` は言語、フレームワーク、ルート、テンプレート、関数をウェーブ単位で一覧にし、
  すべての依存関係を対応する Rails の代替とともに示し、あなたと決めるべき事項を挙げます。
- **記録**: `record` は生成した入力と与えた入力で元のアプリの関数を実行し、
  `app record` はすべての HTTP リクエスト (または CLI 呼び出し) の応答を副作用も含めて保存します。
- **動き続けるアプリ**: フロントドアは元のアプリの前に Rails を置き、Rails がまだ担当していない
  すべてのルートをプロキシするので、アプリは移行中もずっと動作し続けます。
- **判定**: `diff` と `app replay` が Rails 移植版を記録と比較し、`gate` を通過して初めて
  その部分は完了となります。

## 何をもって完了とするか

基準はテストではなく動作です。`gate` を通過したとき、その部分は完了です。つまり、記録したすべての
ケースが一致し、記録の改ざん、スタブ、移植版に貼り付けられた記録済みの応答、記録されていない
エラーパス、以前より少ないテスト、rubocop、brakeman のチェックがすべて通ることです。
あなた自身の `bin/rails test` も実行されます。

## ファイルの置き場所

書き出されるものはすべて `<repo>/rails/` に置かれます。Rails アプリと、計画、決定事項、用語集、
ルール、記録済みケース、移植マップを収めた `rails/port/` です。元のアプリが変更されることはありません。

## 次へ

- [クイックスタート](/ja/docs/introduction/quick-start)
- [ループ](/ja/docs/concepts/the-loop)
- [アプリ全体を移植する](/ja/docs/whole-apps/overview)
