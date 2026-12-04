---
title: "Install"
description: "Install the rails-anything CLI from npm."
---

# Install

```sh
npm install -g rails-anything
```

This installs the `rails-anything` command: the CLI, the MCP server (`rails-anything mcp`) and the
agent skill.

## Requirements

- **Node.js** to run the CLI.
- **Ruby and Rails 8** (7.2 works) for the port. `rails-anything doctor` checks both.
- **The original's own runtime**: Python, Node, Go, a JDK, .NET, PHP, Rust or Swift, whichever
  your app needs to run, because recording runs it.

Then register it with your agents: [Set up your agent](/docs/introduction/agents).
