---
title: "Siapkan agent Anda"
description: "Tambahkan skill dan MCP server Rails Anything ke Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, dan Cline."
---

# Siapkan agent Anda

```sh
rails-anything setup
```

`setup` menambahkan skill dan MCP server ke **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, dan
Cline**. Setelah itu, restart agent agar keduanya terbaca.

## Klien MCP lainnya

Jalankan server sendiri:

```sh
rails-anything mcp
```

Server ini menyediakan setiap langkah sebagai tool; lihat [Tool MCP](/id/docs/reference/mcp-tools).

## Sebagai plugin Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Apa yang dilakukan skill

Skill ini menanyai Anda soal keputusan-keputusan penting (database, auth, standar kesetaraan,
cut-over) lalu mencatatnya sebagai ADR, berhenti di checkpoint yang Anda pilih, dan berhenti untuk
bertanya jika tiga percobaan berturut-turut tidak menambah satu pun case yang cocok. Koreksi yang
Anda berikan menjadi rule yang dipatuhi oleh setiap bagian berikutnya (`rails-anything rules --add`).
