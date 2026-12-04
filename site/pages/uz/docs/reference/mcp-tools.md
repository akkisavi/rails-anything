---
title: "MCP vositalari"
description: "Migratsiya qadamlari MCP vositalari sifatida."
---

# MCP vositalari

`rails-anything mcp` CLI bilan bir xil qadamlarga ega MCP serverini ishga tushiradi:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Shuningdek, ikkita prompt mavjud: `port_whole_app` (butun ilovani Rails + Hotwire + daisyUI'ga ko'chirish) va `port_unit` (bitta funksiyani ko'chirib, uning gate tekshiruvidan o'tish).

Agentingizda MCP vositalari bo'lmasa, CLI ham xuddi shu ishni bajaradi.
