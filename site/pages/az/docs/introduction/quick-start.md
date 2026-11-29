---
title: "Sürətli başlanğıc"
description: "Ruby Anything-i quraşdırın, kodlaşdırma agentinizdə qeydiyyatdan keçirin və miqrasiyaya başlayın."
---

# Sürətli başlanğıc

## Qoy agentiniz etsin

Bunu Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot və ya Cline-a yapışdırın:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Agent Ruby Anything skill-ini yükləyir, portun asılı olduğu qərarları sizdən soruşur və
seçdiyiniz yoxlama nöqtələrində dayanır.

## Və ya özünüz edin

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Xəbərdarlıq.** Qeydə alma orijinalın real kodunu işə salır. Surət üzərində, test verilənlər
> bazası ilə işləyin (`--db-reset "<command>"`). Onu heç vaxt production məlumatlarına yönəltməyin.

## Yeganə əmr: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Hər işə salma miqrasiyanı növbəti mərhələyə keçirir və `rails/port/TASK.md` faylını yazır.
Orada deyiləni edin (və ya agentinizə etdirin), sonra `go` əmrini yenidən işə salın. Bax:
[Dövr](/az/docs/concepts/the-loop).
