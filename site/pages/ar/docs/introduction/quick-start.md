---
title: "البدء السريع"
description: "ثبّت Ruby Anything، وسجّله لدى وكيل البرمجة لديك، وابدأ عملية ترحيل."
---

# البدء السريع

## دع وكيلك يتولّى الأمر

الصق هذا في Claude Code أو Codex أو Cursor أو Gemini CLI أو OpenCode أو Windsurf أو GitHub Copilot أو Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

يحمّل الوكيل الـ skill الخاص بـ Ruby Anything، ويسألك عن القرارات التي يعتمد عليها النقل، ويتوقف
عند نقاط التحقق التي تختارها.

## أو نفّذه بنفسك

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **تحذير.** التسجيل يشغّل الكود الحقيقي للتطبيق الأصلي. اعمل على نسخة، مع قاعدة بيانات للاختبار
> (`--db-reset "<command>"`). لا توجّهه أبدًا إلى بيانات الإنتاج.

## الأمر الوحيد: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

كل تشغيل ينقل عملية الترحيل إلى مرحلتها التالية ويكتب `rails/port/TASK.md`. نفّذ ما يقوله
(أو دع وكيلك ينفّذه)، ثم شغّل `go` مجددًا. راجع [الحلقة](/ar/docs/concepts/the-loop).
