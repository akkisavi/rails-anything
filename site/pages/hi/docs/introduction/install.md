---
title: "Install"
description: "npm से rails-anything CLI install करें।"
---

# Install

```sh
npm install -g rails-anything
```

इससे `rails-anything` command install होता है: CLI, MCP server (`rails-anything mcp`) और
agent skill।

## ज़रूरतें

- CLI चलाने के लिए **Node.js**।
- Port के लिए **Ruby और Rails 8** (7.2 भी चलता है)। `rails-anything doctor` दोनों जाँचता है।
- **Original का अपना runtime**: Python, Node, Go, कोई JDK, .NET, PHP, Rust या Swift, जो भी
  आपके app को चलने के लिए चाहिए, क्योंकि recording उसे चलाती है।

फिर इसे अपने agents में register करें: [अपना agent सेट करें](/hi/docs/introduction/agents)।
