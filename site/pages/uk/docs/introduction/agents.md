---
title: "Налаштування агента"
description: "Додайте скіл і MCP-сервер Rails Anything до Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot та Cline."
---

# Налаштування агента

```sh
rails-anything setup
```

`setup` додає скіл і MCP-сервер до **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot та
Cline**. Після цього перезапустіть агента, щоб він їх підхопив.

## Будь-який інший MCP-клієнт

Запустіть сервер самостійно:

```sh
rails-anything mcp
```

Він надає кожен крок як інструмент; див. [Інструменти MCP](/uk/docs/reference/mcp-tools).

## Як плагін Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Що робить скіл

Скіл детально розпитує вас про рішення (база даних, автентифікація, планка еквівалентності,
перехід) і фіксує їх як ADR, зупиняється на обраних вами контрольних точках і зупиняється, щоб
запитати, коли три спроби поспіль не додають жодного кейсу, що збігається. Ваші виправлення стають
правилами, яких дотримується кожна наступна частина (`rails-anything rules --add`).
