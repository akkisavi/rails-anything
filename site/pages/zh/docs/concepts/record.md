---
title: "Record"
description: "录制原函数的返回值、抛出的异常和打印的输出。"
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` 用生成的输入和给定的输入运行原应用，把每次调用的返回值、抛出的异常和打印的输出保存到 `rails/port/cases/*.jsonl`。这些用例就是移植版必须匹配的规范。

## 你的测试变成用例

`--from-tests -- <test command>` 会对函数插桩后运行原应用自己的测试套件（Python、TypeScript、JavaScript），它产生的每个不同的调用都会成为一个用例，与生成的用例放在一起（使用 `--no-generate` 则只保留这些）。之后源文件会逐字节恢复，即使中途崩溃也是如此。

## 时钟

当函数读取时钟（`datetime.now`、`Date.now`、`time.time`、`date.today`）时，录制时加上 `--pin-clock`。这样原应用看到的时间是 2026-01-01T00:00:00Z，而 `diff` 运行移植版时，会把 `Time.now`、`Date.today` 和 `DateTime.now` 冻结在同一时刻。

随机数无法跨语言匹配：应把随机值改成参数（或注入一个随机数生成器）。
