---
title: "ابزارهای MCP"
description: "گام‌های یک مهاجرت به‌صورت ابزارهای MCP."
---

# ابزارهای MCP

`rails-anything mcp` یک سرور MCP با همان گام‌های CLI اجرا می‌کند:

`status`، `go`، `analyze`، `bridge`، `record`، `diff`، `gate`، `rules`، `app_record`، `app_replay`،
`app_front_door`، `app_wire`، `app_status`، `app_lift`، `doctor`.

همچنین دو prompt ارائه می‌دهد: `port_whole_app` (مهاجرت کل اپ به Rails + Hotwire + daisyUI)
و `port_unit` (پورت یک function و عبور از gate آن).

اگر ابزارهای MCP در ایجنت شما در دسترس نیستند، CLI همان کار را انجام می‌دهد.
