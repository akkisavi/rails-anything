---
title: "Quick start"
description: "Instal Ruby Anything, daftarkan ke coding agent Anda, dan mulai migrasi."
---

# Quick start

## Biarkan agent yang mengerjakan

Tempelkan ini ke Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, atau Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Agent akan memuat skill Ruby Anything, menanyakan keputusan-keputusan yang menentukan port, dan
berhenti di checkpoint yang Anda pilih.

## Atau kerjakan sendiri

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Peringatan.** Perekaman menjalankan kode asli yang sebenarnya. Bekerjalah pada salinan, dengan
> database test (`--db-reset "<command>"`). Jangan pernah mengarahkannya ke data production.

## Satu perintah: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Setiap kali dijalankan, migrasi maju ke tahap berikutnya dan `rails/port/TASK.md` ditulis.
Kerjakan apa yang tertulis di sana (atau serahkan ke agent), lalu jalankan `go` lagi. Lihat
[Loop](/id/docs/concepts/the-loop).
