---
title: "Настройка агента"
description: "Добавьте скилл Rails Anything и MCP-сервер в Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot и Cline."
---

# Настройка агента

```sh
rails-anything setup
```

`setup` добавляет скилл и MCP-сервер в **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot и
Cline**. После этого перезапустите агента, чтобы он их подхватил.

## Любой другой MCP-клиент

Запустите сервер сами:

```sh
rails-anything mcp
```

Он открывает каждый шаг как инструмент; см. [Инструменты MCP](/ru/docs/reference/mcp-tools).

## Как плагин Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Что делает скилл

Скилл подробно расспрашивает вас о решениях (база данных, аутентификация, критерий
эквивалентности, переключение) и записывает их в виде ADR, останавливается на выбранных вами
контрольных точках и спрашивает вас, если три попытки подряд не дали ни одного нового совпавшего
кейса. Ваши исправления становятся правилами, которые соблюдает каждая следующая часть
(`rails-anything rules --add`).
