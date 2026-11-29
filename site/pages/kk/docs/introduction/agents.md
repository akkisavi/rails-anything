---
title: "Агентті баптау"
description: "Ruby Anything skill мен MCP серверін Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot және Cline үшін қосыңыз."
---

# Агентті баптау

```sh
ruby-anything setup
```

`setup` skill мен MCP серверін **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot және Cline** үшін қосады. Оларды жүктеуі үшін кейін агентті қайта іске қосыңыз.

## Басқа MCP клиенті

Серверді өзіңіз іске қосыңыз:

```sh
ruby-anything mcp
```

Ол әр қадамды құрал ретінде ұсынады; [MCP құралдары](/kk/docs/reference/mcp-tools) бөлімін қараңыз.

## Claude Code плагині ретінде

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## Skill не істейді

Skill шешімдерді (дерекқор, аутентификация, сәйкестік талабы, ауысу) сізбен жан-жақты талқылап, ADR ретінде жазады, таңдаған бақылау нүктелеріңізде тоқтайды және үш әрекеттен кейін бірде-бір жағдай сәйкес келмесе, сұрау үшін тоқтайды. Сіз енгізген түзетулер кейінгі әр бөлік сақтайтын ережелерге айналады (`ruby-anything rules --add`).
