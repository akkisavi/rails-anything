---
title: "Analyze"
description: "规划迁移：路由、模板、按批次划分的函数、依赖和决策。"
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` 只生成报告。它是一个普通命令，所以生成报告不消耗任何 token。报告列出：

- 从仓库中检测到的语言和框架；
- 路由、模板和函数，按[批次（wave）](/zh/docs/concepts/the-loop#%E6%89%B9%E6%AC%A1)分组，并标出 `start_here` 单元；
- 每个依赖及其 Rails 对应方案，没有对应方案的标为 `rails: null`；
- 每个单元的风险，定位到 `file:line`；
- 需要与你确定的决策，每项都附带推荐方案。

没有 Rails 对应方案的依赖，绝不会被悄悄地手写实现：要对照一手资料进行调研，并把它标记出来。
