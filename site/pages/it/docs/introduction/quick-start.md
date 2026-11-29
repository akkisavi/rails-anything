---
title: "Guida rapida"
description: "Installa Ruby Anything, registralo nel tuo coding agent e avvia una migrazione."
---

# Guida rapida

## Lascia fare al tuo agente

Incolla questo in Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot o Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

L'agente carica la skill di Ruby Anything, ti chiede le decisioni da cui dipende il port e si
ferma ai checkpoint che scegli.

## Oppure fallo tu

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Attenzione.** La registrazione esegue il codice reale dell'originale. Lavora su una copia, con
> un database di test (`--db-reset "<command>"`). Non puntarlo mai su dati di produzione.

## Un solo comando: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Ogni esecuzione porta la migrazione alla fase successiva e scrive `rails/port/TASK.md`. Fai quello
che dice (o lascialo fare al tuo agente), poi esegui di nuovo `go`. Vedi [Il ciclo](/it/docs/concepts/the-loop).
