---
title: "CLI"
description: "rails-anything के सभी commands।"
---

# CLI

| Command | यह क्या करता है |
|---|---|
| `rails-anything go [-- <start command>]` | Migration को अगले stage पर ले जाएँ और `rails/port/TASK.md` लिखें |
| `rails-anything status [<repo>] [--json]` | माइग्रेशन कहाँ रुका: चरण, अगला कदम, खुली यूनिट्स (केवल पढ़ता है; नए सत्र में सबसे पहले चलाएँ) |
| `rails-anything analyze <repo>` | Plan: routes, templates, waves में functions, dependencies, फ़ैसले |
| `rails-anything bridge <repo> <unit>` | `app/services` में एक function के लिए Ruby skeleton |
| `rails-anything record <repo> <unit>` | Original function को edge cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` पर record करें |
| `rails-anything diff <repo> <unit>` | Cases को Ruby port पर replay करें (N/N होना चाहिए) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | पूरा तभी, जब gate pass हो |
| `rails-anything rules <repo> [--add "<rule>"]` | आपका सुधारा हुआ behavior, जिसे आगे का हर हिस्सा मानता है |
| `rails-anything drift <repo>` | क्या record होने के बाद original बदल गया है? |
| `rails-anything app record <repo> --http -- <start command>` | पूरे original को HTTP के ज़रिए record करें (side effects के लिए `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI tool record करें |
| `rails-anything app front-door <repo>` | Rails app जो अभी port न हुए routes को proxy करता है |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Route Rails को सौंपें (CLI के लिए `--command <name>`) |
| `rails-anything app replay <repo>` | हर HTTP case को Rails के ज़रिए replay करें (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback rate, wired routes, पूरे हुए units |
| `rails-anything app lift <repo>` | जब कुछ भी fall back न करे तो proxy हटाएँ |
| `rails-anything setup \| doctor \| mcp` | Agents के लिए install, runtimes की जाँच, MCP server |
