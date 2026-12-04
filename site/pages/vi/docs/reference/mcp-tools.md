---
title: "Công cụ MCP"
description: "Các bước của một migration dưới dạng công cụ MCP."
---

# Công cụ MCP

`rails-anything mcp` chạy một MCP server với các bước giống như CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Nó cũng cung cấp hai prompt: `port_whole_app` (chuyển cả ứng dụng sang Rails + Hotwire + daisyUI)
và `port_unit` (port một function và vượt qua gate của nó).

Nếu agent của bạn không có các công cụ MCP, CLI cũng làm được y như vậy.
