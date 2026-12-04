---
title: "Agentiňizi sazlaň"
description: "Rails Anything skill we MCP serwerini Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot we Cline-a goşuň."
---

# Agentiňizi sazlaň

```sh
rails-anything setup
```

`setup` skill we MCP serwerini **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot we Cline-a** goşýar. Olaryň güýje girmegi üçin agenti täzeden işlediň.

## Başga MCP klienti

Serweri özüňiz işlediň:

```sh
rails-anything mcp
```

Ol her ädimi gural hökmünde hödürleýär; [MCP gurallaryna](/tk/docs/reference/mcp-tools) serediň.

## Claude Code plagini hökmünde

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill näme edýär

Skill kararlar (maglumatlar bazasy, autentifikasiýa, laýyklyk ölçegi, geçiş) barada jikme-jik soraýar we olary ADR hökmünde ýazýar, saýlan gözegçilik nokatlaryňyzda saklanýar hem-de üç synanyşykdan hiç bir täze ýagdaý gabat gelmese soramak üçin saklanýar. Girizýän düzedişleriňiz soňraky ähli bölekleriň saklaýan düzgünlerine öwrülýär (`rails-anything rules --add`).
