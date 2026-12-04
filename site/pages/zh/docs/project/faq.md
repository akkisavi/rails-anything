---
title: "常见问题"
description: "关于 Rails Anything 的常见问题。"
---

# 常见问题

## 它会翻译我的代码吗？

不会。Ruby 代码由你的编程 Agent 编写。Rails Anything 录制原应用的行为，让应用在 Rails 前门后面持续运行，并告诉你每个部分何时已经匹配。

## 它会修改原应用吗？

不会。它写入的所有内容都位于 `<repo>/rails/`。`--from-tests` 会在你的测试运行期间对源文件插桩，之后逐字节恢复。

## 在我的应用上运行安全吗？

录制会运行原应用的真实代码。请在副本上操作，并使用测试数据库（`--db-reset`）。切勿让它连接生产数据。

## 为什么是 Rails、Hotwire 和 daisyUI？

它们是默认的目标技术栈：服务端渲染的 HTML，搭配 Turbo 和 Stimulus，并用 Tailwind 和 daisyUI 做样式。你的 ADR 可以选择其他方案。

## 这个想法从何而来？

Rails Anything 的灵感来自 Erkam Yaman 的 [rust-anything](https://github.com/erkamyaman/rust-anything)，它以同样的方式把应用迁移到 Rust。如果你要把代码迁移到 Rust，就用它。
