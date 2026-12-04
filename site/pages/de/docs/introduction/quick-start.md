---
title: "Schnellstart"
description: "Installiere Rails Anything, registriere es bei deinem Coding-Agent und starte eine Migration."
---

# Schnellstart

## Lass deinen Agent das machen

Füge das in Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot oder Cline ein:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Der Agent lädt den Rails-Anything-Skill, fragt dich nach den Entscheidungen, von denen der Port
abhängt, und stoppt an den Checkpoints, die du wählst.

## Oder mach es selbst

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Achtung.** Beim Aufzeichnen läuft der echte Code des Originals. Arbeite auf einer Kopie und
> mit einer Testdatenbank (`--db-reset "<command>"`). Richte es nie auf Produktionsdaten.

## Der eine Befehl: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Jeder Lauf bringt die Migration in die nächste Phase und schreibt `rails/port/TASK.md`. Mach, was
dort steht (oder lass es deinen Agent machen), und führe dann wieder `go` aus. Siehe
[Der Loop](/de/docs/concepts/the-loop).
