---
title: "البدء السريع"
description: "ثبّت Rails Anything، وسجّله لدى وكيل البرمجة لديك، وابدأ عملية ترحيل."
---

# البدء السريع

## دع وكيلك يتولّى الأمر

الصق هذا في Claude Code أو Codex أو Cursor أو Gemini CLI أو OpenCode أو Windsurf أو GitHub Copilot أو Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

يحمّل الوكيل الـ skill الخاص بـ Rails Anything، ويسألك عن القرارات التي يعتمد عليها النقل، ويتوقف
عند نقاط التحقق التي تختارها.

## أو نفّذه بنفسك

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **تحذير.** التسجيل يشغّل الكود الحقيقي للتطبيق الأصلي. اعمل على نسخة، مع قاعدة بيانات للاختبار
> (`--db-reset "<command>"`). لا توجّهه أبدًا إلى بيانات الإنتاج.

## الأمر الوحيد: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

كل تشغيل ينقل عملية الترحيل إلى مرحلتها التالية ويكتب `rails/port/TASK.md`. نفّذ ما يقوله
(أو دع وكيلك ينفّذه)، ثم شغّل `go` مجددًا. راجع [الحلقة](/ar/docs/concepts/the-loop).
