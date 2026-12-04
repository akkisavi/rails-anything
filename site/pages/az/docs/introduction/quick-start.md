---
title: "Sürətli başlanğıc"
description: "Rails Anything-i quraşdırın, kodlaşdırma agentinizdə qeydiyyatdan keçirin və miqrasiyaya başlayın."
---

# Sürətli başlanğıc

## Qoy agentiniz etsin

Bunu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot və ya Cline-a yapışdırın:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Agent Rails Anything skill-ini yükləyir, portun asılı olduğu qərarları sizdən soruşur və
seçdiyiniz yoxlama nöqtələrində dayanır.

## Və ya özünüz edin

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Xəbərdarlıq.** Qeydə alma orijinalın real kodunu işə salır. Surət üzərində, test verilənlər
> bazası ilə işləyin (`--db-reset "<command>"`). Onu heç vaxt production məlumatlarına yönəltməyin.

## Yeganə əmr: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Hər işə salma miqrasiyanı növbəti mərhələyə keçirir və `rails/port/TASK.md` faylını yazır.
Orada deyiləni edin (və ya agentinizə etdirin), sonra `go` əmrini yenidən işə salın. Bax:
[Dövr](/az/docs/concepts/the-loop).
