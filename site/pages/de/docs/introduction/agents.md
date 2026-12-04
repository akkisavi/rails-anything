---
title: "Agent einrichten"
description: "Füge den Rails-Anything-Skill und den MCP-Server zu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot und Cline hinzu."
---

# Agent einrichten

```sh
rails-anything setup
```

`setup` fügt den Skill und den MCP-Server zu **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot und
Cline** hinzu. Starte den Agent danach neu, damit er beides lädt.

## Andere MCP-Clients

Starte den Server selbst:

```sh
rails-anything mcp
```

Er stellt jeden Schritt als Tool bereit; siehe [MCP-Tools](/de/docs/reference/mcp-tools).

## Als Claude-Code-Plugin

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Was der Skill macht

Der Skill fragt dich gründlich zu den Entscheidungen aus (Datenbank, Auth, Maßstab für
Gleichwertigkeit, Cut-over) und hält sie als ADRs fest. Er stoppt an den Checkpoints, die du
wählst, und hält an, um nachzufragen, wenn drei Versuche keinen weiteren passenden Fall bringen.
Deine Korrekturen werden zu Regeln, die jedes spätere Teilstück einhält
(`rails-anything rules --add`).
