---
title: "Gate"
description: "gate 通过才算完成。"
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## 单元 gate 检查什么

- 该单元已录制，且录制未被改动（修改过的 `cases.jsonl` 会导致失败）；
- 录制是最新的（原应用有变化时：重新录制）；
- Ruby 语法有效，且方法已定义；
- 没有 `NotImplementedError` / `TODO` 桩代码，也没有调试器调用；
- 结果是计算出来的：把录制的结果直接写进代码会失败；
- 移植代码的行数最多为原代码行数的 3 倍再加 50；
- 原代码中的每个 `raise` / `throw` 都有录制的用例覆盖到（当 gate 指出时，用 `record --inputs` 补充一个用例）；
- 测试和断言的数量永远不少于上一次通过 gate 时；
- rubocop 检查无问题；
- 每个录制的用例都匹配。

每个失败的检查都附带一个 `fix`：先运行它。

## 在 CI 中

内置的 GitHub Action 会在每个 pull request 上运行 `gate`：参见 [CI](/zh/docs/reference/ci)。
