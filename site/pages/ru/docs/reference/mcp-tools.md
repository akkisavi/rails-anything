---
title: "Инструменты MCP"
description: "Шаги миграции в виде инструментов MCP."
---

# Инструменты MCP

`rails-anything mcp` запускает MCP-сервер с теми же шагами, что и CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Кроме того, он предлагает два промпта: `port_whole_app` (перевести всё приложение на Rails + Hotwire + daisyUI)
и `port_unit` (портировать одну функцию и пройти её gate).

Если в вашем агенте нет инструментов MCP, то же самое делает CLI.
