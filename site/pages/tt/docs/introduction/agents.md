---
title: "Агентны көйләү"
description: "Rails Anything skill һәм MCP серверын Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot һәм Cline өчен өстәгез."
---

# Агентны көйләү

```sh
rails-anything setup
```

`setup` skill һәм MCP серверын **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot һәм Cline** өчен өсти. Аларны йөкләсен өчен агентны яңадан эшләтегез.

## Башка MCP клиенты

Серверны үзегез эшләтегез:

```sh
rails-anything mcp
```

Ул һәр адымны корал буларак тәкъдим итә; [MCP коралларын](/tt/docs/reference/mcp-tools) карагыз.

## Claude Code плагины буларак

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill нәрсә эшли

Skill карарларны (мәгълүмат базасы, аутентификация, туры килү таләбе, күчү) сезнең белән җентекләп тикшерә һәм ADR итеп яза, сез сайлаган тикшерү нокталарында туктый, шулай ук өч омтылыш бер генә очракны да туры китермәсә, сорау өчен туктый. Сез керткән төзәтмәләр киләсе һәр өлеш саклый торган кагыйдәләргә әйләнә (`rails-anything rules --add`).
