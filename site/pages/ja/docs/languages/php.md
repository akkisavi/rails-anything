---
title: "PHP と Laravel から Ruby へ"
description: "PHP と Laravel の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# PHP と Laravel から Ruby へ

レコーダー: polyglot PHP アダプター (関数と static メソッドを、生成したドライバー経由で呼び出します)。
Laravel のルート (`Route::get`) は `analyze` が検出します。

## Laravel から Rails へ (両者は近い親戚です)

| Laravel | Rails |
|---|---|
| `routes/web.php`、`routes/api.php` | `config/routes.rb` (`/api` プレフィックスは保つ) |
| コントローラー + `Request $request` | コントローラーアクション + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + 記録されたボディを返す `rescue_from` |
| Blade (`@extends`、`@section`、`@foreach`、`{{ }}`) | ERB のレイアウト (`yield`/`content_for`)、`each`、`<%= %>` (frontend.md) |
| Eloquent のモデル、リレーション、スコープ、キャスト | ActiveRecord のモデル、関連、スコープ、`attribute`/シリアライザー |
| マイグレーション | Rails のマイグレーション。ただし最初は既存のテーブルを使う (ADR) |
| Form Request / `$request->validate([...])` | モデルのバリデーションまたはフォームオブジェクト |
| ミドルウェア | `before_action` / Rack ミドルウェア |
| キュー / ジョブ | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`、credentials、`ENV` |
| Sanctum / Breeze の認証 | Rails の認証ジェネレーター。bcrypt のハッシュはそのまま使える (`$2y$` -> `$2a$`) |

## 構文の対応

- **エラー**: `InvalidArgumentException` -> `ArgumentError`、`DivisionByZeroError` ->
  `ZeroDivisionError`、`RuntimeException` -> `RuntimeError`。アプリ独自の例外は名前をそのまま保ちます。
- **配列は順序付きマップ**: キーが `0..n-1` の PHP 配列は JSON のリストになりますが、(`unset` や
  `array_filter` の後で) 欠番があると JSON のオブジェクトになります。記録にリストが現れている箇所では
  `array_values` の意味 (`values`) を使ってください。
- **null** -> `nil`。`isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`。`empty($x)` は
  `0`、`"0"`、`""`、`[]`、`null` に対して true です。
- **文字列**: `strlen` はバイト数を数え (`bytesize`)、`mb_strlen` は文字数を数えます (`length`)。
  `.` による連結 -> 式展開。

## 落とし穴

- **緩い比較** (`==`、strict なしの `in_array`): `"1" == 1`、`"abc" == 0` (PHP 7)。記録済みケースが
  依存している箇所では、型強制を明示的に移植します。
- **丸め**: `round(2.5) == 3`、`round(-2.5) == -3` (0 から遠い方向へ丸める) は Ruby の `round` と同じです。
  `intdiv` は 0 方向へ切り捨て、`%` は被除数の符号を取り (`remainder`)、`/` は割り切れるときは int
  (`4 / 2 === 2`)、それ以外は float を返します。
- **int のオーバーフロー** は黙って float に変わります。
- `json_encode` はデフォルトで `/` を `\/` に、Unicode を `\uXXXX` にエスケープします。ボディのテキストは
  異なりますが、パースした JSON は等しくなります (リプレイはパースした JSON を比較します)。
- `sort`、`usort` は PHP 8 より前は安定ではありません。
