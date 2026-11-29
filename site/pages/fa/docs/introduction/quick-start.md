---
title: "شروع سریع"
description: "Ruby Anything را نصب کنید، آن را در ایجنت کدنویسی خود ثبت کنید و یک مهاجرت را شروع کنید."
---

# شروع سریع

## بگذارید ایجنت انجامش دهد

این را در Claude Code، Codex، Cursor، Gemini CLI، OpenCode، Windsurf، GitHub Copilot یا Cline بچسبانید:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

ایجنت skill مربوط به Ruby Anything را بارگذاری می‌کند، تصمیم‌هایی را که پورت به آن‌ها وابسته است از شما می‌پرسد،
و در checkpointهایی که انتخاب می‌کنید متوقف می‌شود.

## یا خودتان انجامش دهید

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **هشدار.** ضبط، کد واقعی نسخهٔ اصلی را اجرا می‌کند. روی یک کپی و با یک دیتابیس آزمایشی کار کنید
> (`--db-reset "<command>"`). هرگز آن را به داده‌های production وصل نکنید.

## تنها دستوری که لازم دارید: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

هر اجرا مهاجرت را به مرحلهٔ بعد می‌برد و `rails/port/TASK.md` را می‌نویسد. کاری را که در آن آمده انجام دهید
(یا بگذارید ایجنت انجام دهد)، سپس دوباره `go` را اجرا کنید. [چرخهٔ کار](/fa/docs/concepts/the-loop) را ببینید.
