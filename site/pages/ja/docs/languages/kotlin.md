---
title: "Kotlin から Ruby へ"
description: "Kotlin の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Kotlin から Ruby へ

レコーダー: polyglot Kotlin アダプター (kotlinc + Java のドライバー)。トップレベル関数を記録できます。
Ktor と Spring (Kotlin) のルートは `analyze` が検出します。Spring については java.md を参照してください。

## 構文の対応

- **Null 安全**: `String?` -> `nil` の可能性あり、`?.` -> `&.`、`?:` -> `||` (false が有効な値でない場合)
  または `.nil? ? d : x`、`!!` -> `NoMethodError` のようなエラーを送出するのは記録済みケースに現れる場合だけ。
- **エラー**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`、`check()` ->
  `RuntimeError` (IllegalStateException)、`error(msg)` -> `raise msg`。
- **データクラス** -> `Data.define` (値による等価性、`copy` には `with`)。
- **sealed クラス / `when`** -> `case ... in` のパターンマッチ、またはクラスに対する `case`。
- **コレクション**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`。`listOf` はイミュータブルです。変更がバグになる場合は
  `freeze` してください。
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> ルート + `render json:`。

## 落とし穴

- 数値の落とし穴は Java と同じです: `Int` のオーバーフローは循環し、`/` は 0 方向へ切り捨て、`%` は
  被除数の符号を取り (`remainder`)、`roundToInt()` は 0.5 を +∞ 方向へ切り上げます (`2.5 -> 3`、
  `-2.5 -> -2`)。
- `String.length` は UTF-16 のユニットを数えます。Ruby が `nil` を返す場面で、`substring` は
  `StringIndexOutOfBoundsException` (-> `IndexError`) を送出します。
- 文字列に対する `toInt()` は `NumberFormatException` (-> `ArgumentError`、`Integer(s)` と同様) を
  送出します。`toIntOrNull()` -> `Integer(s, exception: false)`。
