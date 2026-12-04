---
title: "Outils MCP"
description: "Les étapes d'une migration sous forme d'outils MCP."
---

# Outils MCP

`rails-anything mcp` lance un serveur MCP avec les mêmes étapes que la CLI :

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Il propose aussi deux prompts : `port_whole_app` (migrer l'application entière vers Rails + Hotwire
+ daisyUI) et `port_unit` (porter une fonction et faire passer son gate).

Si les outils MCP n'apparaissent pas dans votre agent, la CLI fait la même chose.
