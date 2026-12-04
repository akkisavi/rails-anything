---
title: "MCP кораллары"
description: "Күчерү адымнары MCP кораллары буларак."
---

# MCP кораллары

`rails-anything mcp` CLI белән бер үк адымнары булган MCP серверын эшләтә:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Ул шулай ук ике prompt тәкъдим итә: `port_whole_app` (бөтен кушымтаны Rails + Hotwire + daisyUI-га күчерү) һәм `port_unit` (бер функцияне күчереп, аның gate тикшерүен узу).

Агентыгызда MCP кораллары булмаса, CLI шул ук эшне башкара.
