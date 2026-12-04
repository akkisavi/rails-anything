---
title: "Diff、已知差异和漂移"
description: "针对 Ruby 移植版回放录制的用例。"
---

# Diff、已知差异和漂移

```sh
rails-anything diff <repo> <unit-id>
```

`diff` 会针对 Ruby 移植版回放每一个录制的用例，结果必须是 **N/N**。它会对不匹配项进行分组，并指出每一项最先出现差异的位置。不匹配就是行为差异：要修的是移植代码，绝不是录制结果。

## 值如何比较

- 错误类型会跨语言映射：`ValueError` / `IllegalArgumentException` / `ArgumentException` -> `ArgumentError`；`KeyError` / `NoSuchElementException` -> `KeyError`；`IndexError` / `IndexOutOfBounds` -> `IndexError`；`ZeroDivisionError` / `ArithmeticException` -> `ZeroDivisionError`；普通的 `Error` / `RuntimeException` -> `RuntimeError`。
- 只有使用 `diff --messages` 时才会比较错误消息。
- 数字保留其类型：`diff` 能区分 `1` 和 `1.0`。

## 停滞

如果连续三次修改移植代码都没有新增匹配的用例，`diff` 会报告移植已**停滞**（stalled）。此时应停止修改，把剩余的不匹配项展示给用户并询问：他们也许知道缺失的那条规则。

## 已知差异

移植要保留行为，包括 bug。已知的 bug 要原样移植；在 `gate` 通过后，再用单独的改动修复它，把它影响的每个用例写入 `rails/port/known-diffs.jsonl`（`{"unit", "args", "actual", "reason"}`），并取得用户的同意。

## 漂移

```sh
rails-anything drift <repo>
```

原应用还在不断变化？`drift` 会在每个录制的单元用例和 HTTP/CLI 用例上重新运行原应用，列出现在响应不同的部分，以及没有任何用例录制到的路由。对每个发生漂移的单元，重新 `record`，然后运行 `diff`：新出现的不匹配项就是上游的变化。
