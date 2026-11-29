---
title: "Agentinizi qurun"
description: "Ruby Anything skill-ini və MCP serverini Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot və Cline-a əlavə edin."
---

# Agentinizi qurun

```sh
ruby-anything setup
```

`setup` skill-i və MCP serverini **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot və
Cline**-a əlavə edir. Bundan sonra agenti yenidən başladın ki, onları görsün.

## Hər hansı başqa MCP klienti

Serveri özünüz işə salın:

```sh
ruby-anything mcp
```

O, hər addımı alət kimi təqdim edir; bax: [MCP alətləri](/az/docs/reference/mcp-tools).

## Claude Code plugin-i kimi

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## Skill nə edir

Skill sizi qərarlar (verilənlər bazası, autentifikasiya, ekvivalentlik meyarı, keçid) barədə
ətraflı sorğu-suala tutur və onları ADR kimi yazır, seçdiyiniz yoxlama nöqtələrində dayanır və
üç cəhd heç bir uyğun hal qazandırmadıqda dayanıb soruşur. Etdiyiniz düzəlişlər sonrakı hər
hissənin riayət etdiyi qaydalara çevrilir (`ruby-anything rules --add`).
