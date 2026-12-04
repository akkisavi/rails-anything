---
title: "Configurer votre agent"
description: "Ajoutez le skill Rails Anything et le serveur MCP à Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot et Cline."
---

# Configurer votre agent

```sh
rails-anything setup
```

`setup` ajoute le skill et le serveur MCP à **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot et
Cline**. Redémarrez ensuite l'agent pour qu'il les prenne en compte.

## Tout autre client MCP

Lancez le serveur vous-même :

```sh
rails-anything mcp
```

Il expose chaque étape sous forme d'outil ; voir [Outils MCP](/fr/docs/reference/mcp-tools).

## En tant que plugin Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Ce que fait le skill

Le skill vous interroge sur les décisions (base de données, authentification, niveau d'équivalence,
bascule) et les consigne sous forme d'ADR, s'arrête aux points de contrôle que vous choisissez, et
s'arrête pour vous demander quand trois tentatives n'ajoutent aucun cas correspondant. Les
corrections que vous apportez deviennent des règles que chaque morceau suivant respecte
(`rails-anything rules --add`).
