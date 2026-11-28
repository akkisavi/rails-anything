---
title: "Rust から Ruby へ"
description: "Rust の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Rust から Ruby へ

レコーダー: polyglot Rust アダプター (rustc + 生成したドライバー)。public 関数を記録できます。
Axum と Actix のルートは `analyze` が検出します。

## 構文の対応

- **`Result<T, E>`**: `Err(e)` は raise です。エラー enum の各バリアントを Ruby のエラークラス
  (`class ParseError < StandardError`) に対応づけるか、不正な入力には `ArgumentError` を使います。
  `None` に対する `panic!`/`unwrap` -> raise するのは記録済みケースに現れる場合だけです。
- **`Option<T>`** -> `nil`。`unwrap_or(d)` -> `|| d` (false が有効な値なら明示的な nil チェック)。
  `map`/`and_then` -> `&.then`。
- **構造体 + impl** -> `Data.define` またはクラス。トレイト -> モジュール (ダックタイピング)。データを
  持つ enum -> バリアントごとの `Data.define` + `case ... in`。
- **イテレーター**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`、`fold` -> `reduce`、
  `zip`、`enumerate` -> `zip`、`each_with_index`、`chunks(n)` -> `each_slice(n)`。
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` のような `Json(x)` -> `render json: x, status:
  :created`。エクストラクター (`Path`、`Query`、`Json`) -> `params`。
- **serde**: `#[serde(rename_all = "camelCase")]` と `skip_serializing_if` が JSON のキーを決めます。

## 落とし穴

- **整数型** はリリースビルドでは循環し (明示的には `wrapping_*`)、デバッグビルドでは panic します。
  どちらなのかは記録からわかります。Ruby は決してオーバーフローしません。`/` は 0 方向へ切り捨て
  (Ruby は floor)、`%` は被除数の符号を取り (`remainder`)、正の除数に対する `rem_euclid` -> `%` です。
- **丸め**: `f64::round` は Ruby と同じく 0 から遠い方向へ丸めます。`round_ties_even` ->
  `round(half: :even)`。`format!("{:.2}", x)` は 2 進数の値に対して偶数丸めを行います。
- **文字列**: `len()` はバイト数を数え (`bytesize`)、`chars().count()` はコードポイントを数えます (`length`)。
  バイトオフセットでのスライスは、文字境界でない位置では panic します。
- **HashMap** のイテレーション順はランダムです。出力が HashMap から来ている箇所ではソートしてください。
  `BTreeMap` はソート済みです。
- **float の書式**: `1.0_f64.to_string() == "1"` ですが、Ruby では `1.0.to_s == "1.0"` です。
