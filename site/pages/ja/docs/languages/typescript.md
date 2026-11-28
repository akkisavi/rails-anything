---
title: "TypeScript と JavaScript から Ruby へ"
description: "TypeScript と JavaScript の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# TypeScript と JavaScript から Ruby へ

レコーダー: Node アダプター (モジュールを import します。TypeScript は先にトランスパイルされます)。
フレームワーク: Express、Fastify、Koa、NestJS のルートは `analyze` が検出します。React/Vue/Angular/Svelte/Next.js
のページは ERB ビューになります (frontend.md を参照)。

## 構文の対応

- **エラー**: `throw new Error(m)` -> `raise m` (RuntimeError)、`TypeError` -> `TypeError`、
  `RangeError` -> `RangeError` (または ArgumentError)、独自の `class X extends Error` ->
  `class X < StandardError`。reject された promise は raise です。
- **null / undefined** -> `nil`。`undefined` を持つオブジェクトのキーは `JSON.stringify` で消えますが、
  Rails の `render json:` では `nil` の値は `null` として残ります。元のアプリが undefined のキーが
  消えることに依存していた箇所では `compact` を使ってください。
- **数値**: 型は `number` の 1 つだけです。記録では整数の結果は int、小数の結果は float として現れます。
  `Number.isInteger(5.0)` は true です。記録が int を示している箇所では `Integer` を返してください。
- **真偽値の判定**: JS では `0`、`""`、`NaN`、`null`、`undefined` が偽ですが、Ruby で偽なのは `nil`/`false`
  だけです。文字列なら `x || default` -> `x.presence || default`、数値ならゼロを明示的にチェックします。
  `??` -> `x.nil? ? default : x`。
- **配列**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`。
  比較関数なしの `arr.sort()` は **文字列として** ソートします (`[10, 9, 1].sort() == [1, 10, 9]`)。
  これは `sort_by(&:to_s)` として移植します。`sort((a, b) => a - b)` -> `sort`。
- **オブジェクト** は挿入順を保ちますが、整数のようなキーは例外で、JS はそれらを昇順で先頭に置きます。
  スプレッド `{...a, ...b}` -> `a.merge(b)`。オプショナルチェーン `a?.b` -> `a&.dig(:b)` / `&.`。
- **文字列**: `length` とインデックスは UTF-16 のコードユニットを数えます。絵文字は 2 です。Ruby は
  コードポイントを数えます。絵文字やアストラル文字が長さ、スライス、インデックスに関わる箇所は、
  記録済みケースに現れます。長さを揃えるには `s.encode("UTF-16LE").bytesize / 2` を使ってください。
  `substring` は逆順の引数を入れ替え、`slice` は負の値を受け付けます。`toUpperCase` は `upcase` と
  同じくロケールに依存しません。
- **Express**: `req.params` / `req.query` / `req.body` -> `params`、`res.status(201).json(x)` ->
  `render json: x, status: :created`、`res.redirect(path)` -> `redirect_to path` (どちらも 302)、
  ミドルウェア -> `before_action` / Rack ミドルウェア、`express.static` -> `public/`。
- **非同期**: `await` の連鎖は普通の逐次呼び出しになります。I/O に対する `Promise.all` -> 逐次実行。
  レイテンシが重要だと ADR に書かれている場合だけスレッドを使います。
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord モデル。Mongo のドキュメントには
  スキーマの決定 (ADR) か mongoid gem が必要です。

## 落とし穴

- **丸め**: `Math.round(-2.5) == -2` (0.5 は +∞ 方向) ですが、Ruby では `-2.5.round == -3` です。
  `(x + 0.5).floor` を使ってください。`toFixed(2)` は 2 進数の値を丸めます: `(1.005).toFixed(2) == "1.00"`。
  Ruby の `format("%.2f", 1.005) == "1.00"` も同じですが、`1.005.round(2) == 1.01` なので `format` を使います。
- **整数の除算**: `7 / 2 == 3.5` です。`Math.floor(7 / 2)` は切り捨て (floor)、`Math.trunc` は 0 方向への
  切り捨てです (負の数で結果が異なります)。`%` は被除数の符号を取ります (`-7 % 2 == -1`) が、Ruby は
  除数の符号を取ります (`1`)。`remainder` を使ってください。
- **正規表現**: `u` フラグがなければ `\w` は ASCII のみです (Ruby と同じ)。`/g` を付けて `.test()` を
  使うと、呼び出し間で `lastIndex` の状態が残ります。このバグは記録されている場合だけ移植します。
- **日付**: `new Date(y, m, d)` の月は 0 始まりです。日付のみの文字列を `Date.parse` すると UTC になります。
- **parseInt("12px") == 12** ですが、Ruby の `Integer("12px")` は例外を送出します。`"12px".to_i` を
  使ってください (ただし `parseInt` が `NaN` を返す場面で `to_i` は 0 を返します)。
- **`==` の型強制** (`"1" == 1`): 記録済みケースが依存している箇所では、型強制を明示的に移植します。
