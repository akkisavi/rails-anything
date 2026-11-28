---
title: "Swift から Ruby へ"
description: "Swift の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Swift から Ruby へ

レコーダー: polyglot Swift アダプター (swiftc + 生成したドライバー)。フリー関数と static メソッドを
記録できます。Vapor のルートは app record/replay でチェックします。

## 構文の対応

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"`。エラー enum ごとに
  対応する Ruby のクラスを用意するか、単純な不正入力には `ArgumentError` を使います。
- **オプショナル**: `String?` -> `nil`、`if let`/`guard let` -> `return ... if x.nil?`、`??` ->
  `.nil? ? d : x`、強制アンラップ `!` -> raise するのは記録済みケースに現れる場合だけ。
- **構造体/enum**: 値型 -> `Data.define`。関連値を持つ enum -> ケースごとの `Data.define`
  + `case ... in`。`Codable` のキーが JSON の名前を決めます (`CodingKeys`)。
- **コレクション**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`。
- **Vapor**: `app.get("x", ":id") { req in ... }` -> ルート + アクション、`req.parameters.get("id")` ->
  `params[:id]`、`Abort(.notFound)` -> 記録されたボディを返す `head :not_found`。

## 落とし穴

- **整数のオーバーフロー** は循環せずにトラップ (クラッシュ) します。`&+` は循環します。`/` は 0 方向へ
  切り捨て (Ruby は floor)、`%` は被除数の符号を取ります (`remainder`)。
- **丸め**: `rounded()` は 0 から遠い方向へ丸めます (Ruby の `round`)。`.toNearestOrEven` ->
  `round(half: :even)`。`String(format: "%.2f")` -> `format("%.2f")`。
- **文字列**: `count` は書記素クラスターを数えます (肌の色付きの絵文字は 1 です)。Ruby の `length` は
  コードポイントを数えるので、`s.grapheme_clusters.length` を使ってください。インデックスには int ではなく
  `String.Index` を使います。
- **Dictionary** の順序はランダムです。出力が Dictionary から来ている箇所ではソートしてください。
