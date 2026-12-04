---
title: "Diff、既知の差分とドリフト"
description: "記録したケースを Ruby 移植版に対してリプレイします。"
---

# Diff、既知の差分とドリフト

```sh
rails-anything diff <repo> <unit-id>
```

`diff` は記録したすべてのケースを Ruby 移植版に対してリプレイします。結果は **N/N** でなければ
なりません。不一致をグループにまとめ、それぞれが最初に食い違う箇所を示します。不一致は動作の違いです。
直すのは移植版であり、記録ではありません。

## 値の比較方法

- エラーの系統は言語をまたいで対応づけられます: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`、`KeyError` / `NoSuchElementException` -> `KeyError`、
  `IndexError` / `IndexOutOfBounds` -> `IndexError`、`ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`、素の `Error` / `RuntimeException` -> `RuntimeError`。
- メッセージは `diff --messages` のときだけ比較されます。
- 数値は型が保たれます: `diff` は `1` と `1.0` を区別します。

## 停滞

移植版への変更が 3 回続けて一致するケースを増やさなかった場合、`diff` は移植が **停滞** していると
報告します。編集をやめ、残っている不一致をユーザーに見せて質問してください。欠けているルールを
ユーザーが知っているかもしれません。

## 既知の差分

移植ではバグも含めて動作を保ちます。既知のバグはそのまま移植し、`gate` を通過した後に別の変更で
修正します。その際、変わる各ケースを `rails/port/known-diffs.jsonl`
(`{"unit", "args", "actual", "reason"}`) に記録し、ユーザーの了承を得ます。

## ドリフト

```sh
rails-anything drift <repo>
```

元のアプリが変わり続けている場合は、`drift` が記録済みのすべてのユニットケースと HTTP/CLI ケースで
元のアプリを再実行し、応答が変わったものと、どのケースにも記録されていないルートを一覧にします。
ドリフトしたユニットごとに、もう一度 `record` してから `diff` を実行します。新しく出た不一致が
上流で変わった部分です。
