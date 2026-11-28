---
title: "C# と ASP.NET Core から Ruby へ"
description: "C# と ASP.NET Core の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# C# と ASP.NET Core から Ruby へ

レコーダー: polyglot C# アダプター (`dotnet` + 生成したドライバー)。static メソッドを記録できます。
ASP.NET Core の minimal API (`app.MapGet`) と属性ルーティングのコントローラーは `analyze` が検出します。

## ASP.NET から Rails へ

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | ルート + コントローラーアクション |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (記録されたボディに合わせる) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor ページ / ビュー (`.cshtml`) | ERB ビュー (frontend.md) |
| Entity Framework の `DbContext`、LINQ | ActiveRecord。`Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| データアノテーション (`[Required]`、`[StringLength]`) | `validates` |
| Identity | Rails の認証ジェネレーター (パスワードハッシュが異なるので再ハッシュを計画する) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json の camelCase 出力 | camelCase のキーを保つ |

## 構文の対応

- **エラー**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`、`InvalidOperationException` -> `RuntimeError`、`KeyNotFoundException` ->
  `KeyError`、`FormatException` (`int.Parse`) -> `ArgumentError`。
- **Nullable** の `int?` -> `nil`、`??` -> `.nil? ? d : x`、`?.` -> `&.`。
- コレクションに対する **LINQ** -> Enumerable (`Aggregate` -> `reduce`、`GroupBy` -> `group_by`、
  `ToDictionary` -> `to_h`/`index_by`、空のとき例外を送出する `First()` -> `fetch(0)` / raise)。
- **Record / プロパティ** -> `Data.define` / `attr_reader`。
- **`decimal`** -> `BigDecimal`。Float は絶対に使いません。

## 落とし穴

- **丸め**: `Math.Round(2.5) == 2` (デフォルトは銀行家の丸めです!) -> `round(half: :even)`。
  `MidpointRounding.AwayFromZero` -> `round`。`ToString("F2")` と文字列補間の書式は現在のカルチャを
  使うので、小数点の区切りが `,` になることがあります。
- 整数のオーバーフローは `checked` でなければ循環します。`/` は 0 方向へ切り捨て、`%` は被除数の符号を取ります。
- `string.Length` は UTF-16 のユニットを数えます。`string.Split(' ')` は空の要素を残します (Ruby では
  正規表現を使った `split(" ", -1)`)。
- `Dictionary<K,V>` の列挙順は実際には挿入順ですが、保証はされていません。記録済みケースに順序が
  現れている場合はソートしてください。
- 種類 (kind) のない `DateTime` はローカル時刻です。記録に現れている形式でシリアライズしてください。
