---
title: "Démarrage rapide"
description: "Installez Rails Anything, enregistrez-le auprès de votre agent de code et lancez une migration."
---

# Démarrage rapide

## Laissez votre agent s'en charger

Collez ceci dans Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ou Cline :

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

L'agent charge le skill Rails Anything, vous pose les questions sur les décisions dont dépend le
portage, et s'arrête aux points de contrôle que vous choisissez.

## Ou faites-le vous-même

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Attention.** L'enregistrement exécute le vrai code de l'original. Travaillez sur une copie,
> avec une base de données de test (`--db-reset "<command>"`). Ne le faites jamais pointer vers
> des données de production.

## La seule commande : `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Chaque exécution fait passer la migration à l'étape suivante et écrit `rails/port/TASK.md`.
Faites ce qui y est indiqué (ou laissez votre agent le faire), puis relancez `go`. Voir
[La boucle](/fr/docs/concepts/the-loop).
