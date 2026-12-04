---
title: "Інструменти MCP"
description: "Кроки міграції як інструменти MCP."
---

# Інструменти MCP

`rails-anything mcp` запускає MCP-сервер з тими самими кроками, що й CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Він також пропонує два промпти: `port_whole_app` (мігрувати весь застосунок на Rails + Hotwire + daisyUI)
і `port_unit` (портувати одну функцію і пройти її gate).

Якщо у вашому агенті немає інструментів MCP, те саме робить CLI.
