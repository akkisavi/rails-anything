---
title: "Agentni sozlash"
description: "Ruby Anything skill va MCP serverini Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot va Cline'ga qo'shing."
---

# Agentni sozlash

```sh
ruby-anything setup
```

`setup` skill va MCP serverini **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot va Cline**'ga qo'shadi. Keyin ularni yuklashi uchun agentni qayta ishga tushiring.

## Boshqa MCP klienti

Serverni o'zingiz ishga tushiring:

```sh
ruby-anything mcp
```

U har bir qadamni vosita sifatida taqdim etadi; [MCP vositalari](/uz/docs/reference/mcp-tools)ga qarang.

## Claude Code plagini sifatida

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## Skill nima qiladi

Skill qarorlar (ma'lumotlar bazasi, autentifikatsiya, moslik mezoni, o'tish) haqida batafsil so'rab, ularni ADR sifatida yozadi; siz tanlagan nazorat nuqtalarida to'xtaydi va uchta urinish hech bir yangi holatni moslashtirmasa, so'rash uchun to'xtaydi. Siz kiritgan tuzatishlar keyingi barcha qismlar amal qiladigan qoidalarga aylanadi (`ruby-anything rules --add`).
