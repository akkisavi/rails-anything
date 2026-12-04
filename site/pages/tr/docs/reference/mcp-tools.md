---
title: "MCP araçları"
description: "Bir migration'ın adımları, MCP araçları olarak."
---

# MCP araçları

`rails-anything mcp`, CLI ile aynı adımlara sahip bir MCP sunucusu çalıştırır:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Ayrıca iki prompt sunar: `port_whole_app` (tüm uygulamayı Rails + Hotwire + daisyUI'a taşır) ve
`port_unit` (tek bir fonksiyonu port eder ve gate'ini geçirir).

Agent'ında MCP araçları yoksa CLI aynı işi yapar.
