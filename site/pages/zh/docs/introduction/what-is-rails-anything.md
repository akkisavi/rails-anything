---
title: "什么是 Rails Anything"
description: "将应用逐个部分迁移到 Ruby on Rails，每一步都与原应用进行对比验证。"
---

# 什么是 Rails Anything

Rails Anything 可以把用 TypeScript、JavaScript、Python、Go、Java/Spring Boot、Kotlin、C#、PHP、Rust 或 Swift 编写的应用迁移到 **Ruby on Rails 8**，并使用 Hotwire（Turbo + Stimulus）、Tailwind CSS 和 daisyUI。它一次迁移一个部分，并证明每个部分的行为都与原应用一致。

Ruby 代码由你的编程 Agent 编写。Rails Anything 为它提供基准事实：原应用的**录制行为**就是规范，而不是它的测试，也不是任何人对代码的理解。

## 它做什么，不做什么

Rails Anything 不翻译代码。它提供的是 Agent 无法凭空猜到的东西：

- **一份计划**：`analyze` 按批次（wave）列出语言、框架、路由、模板和函数，列出每个依赖及其 Rails 对应方案，以及需要与你确定的决策；
- **一份录制**：`record` 用生成的输入和给定的输入运行原应用的函数，`app record` 保存每个 HTTP 请求（或 CLI 调用）的响应，包括副作用；
- **一个持续运行的应用**：前门（front door）把 Rails 放在原应用前面，并代理所有 Rails 尚未接管的路由，因此应用在整个过程中都能正常工作；
- **一个判定**：`diff` 和 `app replay` 将 Rails 移植版与录制结果进行对比，只有 `gate` 通过，一个部分才算完成。

## 怎样才算完成

看行为，而不是看你的测试。一个部分在 `gate` 通过时才算完成：每个录制的用例都匹配，并且以下检查全部通过：录制被篡改、桩代码（stub）、把录制的结果直接粘贴进移植代码、未录制的错误路径、测试数量比之前少、rubocop 和 brakeman。你自己的 `bin/rails test` 也会运行。

## 文件存放位置

它写入的所有内容都位于 `<repo>/rails/`：Rails 应用，以及 `rails/port/`，其中包括计划、决策、术语表、规则、录制的用例和移植映射。原应用永远不会被修改。

## 下一步

- [快速开始](/zh/docs/introduction/quick-start)
- [循环](/zh/docs/concepts/the-loop)
- [移植整个应用](/zh/docs/whole-apps/overview)
