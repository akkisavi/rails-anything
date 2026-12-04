---
title: "راه‌اندازی ایجنت"
description: "افزودن skill و سرور MCP مربوط به Rails Anything به Claude Code، Codex، Cursor، Gemini CLI، OpenCode، Windsurf، GitHub Copilot و Cline."
---

# راه‌اندازی ایجنت

```sh
rails-anything setup
```

`setup` skill و سرور MCP را به **Claude Code، Codex، Cursor، Gemini CLI، OpenCode، Windsurf، GitHub Copilot و
Cline** اضافه می‌کند. بعد از آن ایجنت را ری‌استارت کنید تا آن‌ها را بارگذاری کند.

## هر کلاینت MCP دیگر

سرور را خودتان اجرا کنید:

```sh
rails-anything mcp
```

این سرور هر گام را به‌صورت یک tool در اختیار می‌گذارد؛ [ابزارهای MCP](/fa/docs/reference/mcp-tools) را ببینید.

## به‌عنوان پلاگین Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## skill چه کاری انجام می‌دهد

skill دربارهٔ تصمیم‌ها (دیتابیس، احراز هویت، معیار هم‌ارزی، cut-over) از شما سؤال می‌پرسد و آن‌ها را
به‌صورت ADR ثبت می‌کند، در checkpointهایی که انتخاب می‌کنید متوقف می‌شود، و وقتی سه تلاش پیاپی هیچ case
یکسانی اضافه نکند، می‌ایستد و از شما می‌پرسد. اصلاح‌هایی که انجام می‌دهید به قواعدی تبدیل می‌شوند که همهٔ
تکه‌های بعدی رعایتشان می‌کنند (`rails-anything rules --add`).
