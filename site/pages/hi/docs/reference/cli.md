---
title: "CLI"
description: "ruby-anything के सभी commands।"
---

# CLI

| Command | यह क्या करता है |
|---|---|
| `ruby-anything go [-- <start command>]` | Migration को अगले stage पर ले जाएँ और `rails/port/TASK.md` लिखें |
| `ruby-anything status [<repo>] [--json]` | माइग्रेशन कहाँ रुका: चरण, अगला कदम, खुली यूनिट्स (केवल पढ़ता है; नए सत्र में सबसे पहले चलाएँ) |
| `ruby-anything analyze <repo>` | Plan: routes, templates, waves में functions, dependencies, फ़ैसले |
| `ruby-anything bridge <repo> <unit>` | `app/services` में एक function के लिए Ruby skeleton |
| `ruby-anything record <repo> <unit>` | Original function को edge cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` पर record करें |
| `ruby-anything diff <repo> <unit>` | Cases को Ruby port पर replay करें (N/N होना चाहिए) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | पूरा तभी, जब gate pass हो |
| `ruby-anything rules <repo> [--add "<rule>"]` | आपका सुधारा हुआ behavior, जिसे आगे का हर हिस्सा मानता है |
| `ruby-anything drift <repo>` | क्या record होने के बाद original बदल गया है? |
| `ruby-anything app record <repo> --http -- <start command>` | पूरे original को HTTP के ज़रिए record करें (side effects के लिए `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI tool record करें |
| `ruby-anything app front-door <repo>` | Rails app जो अभी port न हुए routes को proxy करता है |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Route Rails को सौंपें (CLI के लिए `--command <name>`) |
| `ruby-anything app replay <repo>` | हर HTTP case को Rails के ज़रिए replay करें (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback rate, wired routes, पूरे हुए units |
| `ruby-anything app lift <repo>` | जब कुछ भी fall back न करे तो proxy हटाएँ |
| `ruby-anything setup \| doctor \| mcp` | Agents के लिए install, runtimes की जाँच, MCP server |
