---
title: "Java と Spring Boot から Ruby へ"
description: "Java と Spring Boot の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Java と Spring Boot から Ruby へ

レコーダー: polyglot Java アダプター (javac + 生成したドライバー)。`public static` メソッドと、
ステートレスなクラス (インスタンスフィールドもコンストラクター引数もない、典型的な
`@Service`/`@Component` のヘルパー) の public メソッドを記録できます。記録時には Spring の
アノテーションが取り除かれ、`target/dependency` にある依存 jar (`mvn dependency:copy-dependencies`) が
クラスパスに追加されます。依存性が注入されるクラスは、app record/replay でチェックします。

## Spring から Rails へ

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + コントローラーアクション、`render json:` |
| `@Controller` + Thymeleaf テンプレート | コントローラーアクション + ERB ビュー (frontend.md) |
| `@PathVariable`、`@RequestParam`、`@RequestBody` | `params[:id]`、`params[:q]`、`params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` の例外 / `@ControllerAdvice` | `ApplicationController` の `rescue_from` で、同じボディとステータスを返す |
| `@Service` | `app/services` のサービスオブジェクト |
| `@Entity` + `JpaRepository` | ActiveRecord モデル。派生クエリ (`findByEmail`) -> `find_by(email:)`、`@Query` -> スコープ / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`、`@Size`、`@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails の認証ジェネレーター + `before_action`。bcrypt のハッシュはそのまま使う |
| `application.properties` / `@Value` | `config/*.yml`、credentials、`ENV.fetch` |
| `@Scheduled` | Solid Queue の定期ジョブ (`config/recurring.yml`) |
| Jackson のフィールド名 (camelCase) | `render json:` でも camelCase のキーを保つ (キー変換付きの `as_json` か明示的なハッシュ) |

## 構文の対応

- **エラー**: `IllegalArgumentException` -> `ArgumentError`、`IllegalStateException` ->
  `RuntimeError`、`NoSuchElementException` (`Optional.get`、`orElseThrow`) -> `KeyError` またはアプリ
  独自のエラー、`NullPointerException` -> `NoMethodError` (記録済みケースに現れる場合だけ移植します)。
- **Optional** -> `nil` の扱い。`orElse(d)` -> `|| d` (false が有効な値なら `.nil? ? d : x`)。
- **Stream**: `stream().filter().map().collect(toList())` -> `select.map`、`Collectors.groupingBy`
  -> `group_by`、`joining(", ")` -> `join(", ")`、`sorted(comparing(X::y))` -> `sort_by(&:y)`。
- **Record / POJO** -> `Data.define` / `Struct` / `attr_reader` を持つ普通のクラス。
- **オーバーロード** -> オプション引数かキーワード引数。すべてのオーバーロードの記録済みケースを確認してください。

## 落とし穴

- **整数のオーバーフロー**: `int` は 2^31 で循環し (`Integer.MAX_VALUE + 1` は負になります)、`long` は
  2^63 で循環します。Ruby の整数は決してオーバーフローしません。循環 (`((x + 2**31) % 2**32) - 2**31`) は
  記録済みケースが到達する箇所だけで移植します。
- **整数の除算** は 0 方向へ切り捨てます (`-7 / 2 == -3`) が、Ruby は floor です (`-4`)。
  `(a.fdiv(b)).truncate` か `a.quo(b).truncate` を使ってください。`%` は被除数の符号を取ります: `remainder` を使います。
- **丸め**: `Math.round(-2.5) == -2` (0.5 は +∞ 方向へ切り上げ)。`RoundingMode.HALF_EVEN` を使う
  `BigDecimal` -> `round(half: :even)`、`HALF_UP` -> `round(half: :up)`。
- **BigDecimal による金額** -> Ruby の `BigDecimal` (require "bigdecimal")。金額に Float は絶対に使いません。
- **文字列**: `length()` は JS と同じく UTF-16 のユニットを数えます。`String.format("%.2f")` -> `format("%.2f")`。
  `equals` と `==`: Ruby の `==` は値を比較します。
- **正規表現**: Java の `\w` は `UNICODE_CHARACTER_CLASS` がなければ ASCII のみで、Ruby と同じです。
  `matches()` は文字列全体に固定されます (`\A...\z`) が、`find()` は違います。
- **HashMap** のイテレーション順は規定されていません。`LinkedHashMap` は Ruby のハッシュと同じく挿入順を
  保ち、`TreeMap` はソート済みです (`sort.to_h`)。元のアプリが `HashMap` を使っていて、記録済みケースに
  順序が現れている箇所では、出力前にソートしてください。
