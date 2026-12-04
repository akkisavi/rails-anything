---
title: "MCP 工具"
description: "以 MCP 工具形式提供的遷移步驟。"
---

# MCP 工具

`rails-anything mcp` 會啟動一個 MCP 伺服器，提供與 CLI 相同的步驟：

`status`、`go`、`analyze`、`bridge`、`record`、`diff`、`gate`、`rules`、`app_record`、`app_replay`、`app_front_door`、`app_wire`、`app_status`、`app_lift`、`doctor`。

它還提供兩個 prompt：`port_whole_app`（把整個應用程式遷移到 Rails + Hotwire + daisyUI）與 `port_unit`（移植一個函式並通過它的 gate）。

如果你的代理中沒有這些 MCP 工具，CLI 也能做到同樣的事。
