---
title: "循环"
description: "迁移如何推进：规划、录制、前门、移植、对比、gate、提升。"
---

# 循环

原应用始终是唯一的事实来源。每个部分的迁移都经过相同的步骤，`rails-anything go` 会告诉你（或你的 Agent）下一步是什么。

1. **规划**：`analyze` 写入 `rails/port/PLAN.md`，包含批次和待定决策。由你确定这些决策；它们会以 ADR 的形式写入 `rails/port/DECISIONS.md`。
2. **录制**：`app record` 捕获整个应用的响应；`record` 捕获单个函数的返回值、抛出的异常和打印的输出。
3. **前门**：`app front-door` 把 Rails 放在原应用前面。所有 Rails 尚未接管的路由都会被代理到原应用，因此应用可以持续运行。
4. **移植**：你的 Agent 一次移植一个路由或单元：`bridge` 生成 Ruby 骨架代码，Agent 编写 Ruby 代码。
5. **验证**：`diff`（单元）和 `app replay`（路由）将移植版与录制结果进行对比。
6. **Gate**：`gate` 通过时，一个部分才算完成。
7. **提升（Lift）**：当不再有任何请求回退到原应用时，`app lift` 会移除代理。

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

每次运行都会推进到下一阶段，并把下一个任务写入 `rails/port/TASK.md`。第一次运行会做分析，然后停下来等你做决策；在 `DECISIONS.md` 中至少有一条 ADR 之前，`go` 会一直等待。

## 批次

`analyze` 把工作按批次（wave）排序，从最低的开始，这样一个路由的模型和服务会在它的控制器之前先变成 Ruby：

| 批次 | 迁移内容 |
|---|---|
| 1 | 模型 |
| 2 | 业务逻辑 |
| 3 | 路由和控制器 |
| 4 | 视图 |
| 5 | 后台任务和邮件 |
| 6 | 提升（Lift） |

同一批次内的单元互不依赖，因此一个批次可以并行移植。
