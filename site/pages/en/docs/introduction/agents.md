---
title: "Set up your agent"
description: "Add the Ruby Anything skill and MCP server to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline."
---

# Set up your agent

```sh
ruby-anything setup
```

`setup` adds the skill and the MCP server to **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and
Cline**. Restart the agent afterwards so it picks them up.

## Any other MCP client

Run the server yourself:

```sh
ruby-anything mcp
```

It exposes every step as a tool; see [MCP tools](/docs/reference/mcp-tools).

## As a Claude Code plugin

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## What the skill does

The skill grills you on the decisions (database, auth, equivalence bar, cut-over) and writes
them down as ADRs, stops at the checkpoints you choose, and stops to ask when three attempts gain
no matching case. Corrections you make become rules every later piece keeps
(`ruby-anything rules --add`).
