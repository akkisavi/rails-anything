---
title: "Агентны көйләү"
description: "Ruby Anything skill һәм MCP серверын Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot һәм Cline өчен өстәгез."
---

# Агентны көйләү

```sh
ruby-anything setup
```

`setup` skill һәм MCP серверын **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot һәм Cline** өчен өсти. Аларны йөкләсен өчен агентны яңадан эшләтегез.

## Башка MCP клиенты

Серверны үзегез эшләтегез:

```sh
ruby-anything mcp
```

Ул һәр адымны корал буларак тәкъдим итә; [MCP коралларын](/tt/docs/reference/mcp-tools) карагыз.

## Claude Code плагины буларак

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## Skill нәрсә эшли

Skill карарларны (мәгълүмат базасы, аутентификация, туры килү таләбе, күчү) сезнең белән җентекләп тикшерә һәм ADR итеп яза, сез сайлаган тикшерү нокталарында туктый, шулай ук өч омтылыш бер генә очракны да туры китермәсә, сорау өчен туктый. Сез керткән төзәтмәләр киләсе һәр өлеш саклый торган кагыйдәләргә әйләнә (`ruby-anything rules --add`).
