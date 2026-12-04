---
title: "Agent'ını kur"
description: "Rails Anything skill'ini ve MCP sunucusunu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ve Cline'a ekle."
---

# Agent'ını kur

```sh
rails-anything setup
```

`setup`, skill'i ve MCP sunucusunu **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ve Cline**'a ekler.
Bunları algılaması için ardından agent'ı yeniden başlat.

## Başka bir MCP istemcisi

Sunucuyu kendin çalıştır:

```sh
rails-anything mcp
```

Her adımı bir araç olarak sunar; bkz. [MCP araçları](/tr/docs/reference/mcp-tools).

## Claude Code eklentisi olarak

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill ne yapar

Skill, kararlar (veritabanı, auth, eşdeğerlik çıtası, geçiş) konusunda seni sorguya çeker ve
bunları ADR olarak yazar; seçtiğin checkpoint'lerde durur ve üç deneme hiçbir yeni vakayı
eşleştirmediğinde durup sana sorar. Yaptığın düzeltmeler, sonraki her parçanın uyduğu kurallara
dönüşür (`rails-anything rules --add`).
