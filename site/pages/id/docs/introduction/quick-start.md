---
title: "Quick start"
description: "Instal Rails Anything, daftarkan ke coding agent Anda, dan mulai migrasi."
---

# Quick start

## Biarkan agent yang mengerjakan

Tempelkan ini ke Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, atau Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Agent akan memuat skill Rails Anything, menanyakan keputusan-keputusan yang menentukan port, dan
berhenti di checkpoint yang Anda pilih.

## Atau kerjakan sendiri

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Peringatan.** Perekaman menjalankan kode asli yang sebenarnya. Bekerjalah pada salinan, dengan
> database test (`--db-reset "<command>"`). Jangan pernah mengarahkannya ke data production.

## Satu perintah: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Setiap kali dijalankan, migrasi maju ke tahap berikutnya dan `rails/port/TASK.md` ditulis.
Kerjakan apa yang tertulis di sana (atau serahkan ke agent), lalu jalankan `go` lagi. Lihat
[Loop](/id/docs/concepts/the-loop).
