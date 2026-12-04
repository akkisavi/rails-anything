---
title: "إعداد الوكيل"
description: "أضف skill الخاص بـ Rails Anything وخادم MCP إلى Claude Code وCodex وCursor وGemini CLI وOpenCode وWindsurf وGitHub Copilot وCline."
---

# إعداد الوكيل

```sh
rails-anything setup
```

يضيف `setup` الـ skill وخادم MCP إلى **Claude Code وCodex وCursor وGemini CLI وOpenCode وWindsurf وGitHub Copilot وCline**.
أعد تشغيل الوكيل بعد ذلك ليتعرّف عليهما.

## أي عميل MCP آخر

شغّل الخادم بنفسك:

```sh
rails-anything mcp
```

يعرض الخادم كل خطوة على شكل أداة؛ راجع [أدوات MCP](/ar/docs/reference/mcp-tools).

## كإضافة (plugin) لـ Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## ما الذي يفعله الـ skill

يستجوبك الـ skill حول القرارات (قاعدة البيانات، والمصادقة، ومعيار التكافؤ، والانتقال النهائي)
ويدوّنها على شكل ADRs، ويتوقف عند نقاط التحقق التي تختارها، ويتوقف ليسألك عندما لا تُنتج ثلاث
محاولات أي حالة متطابقة جديدة. التصحيحات التي تجريها تصبح قواعد تلتزم بها كل قطعة لاحقة
(`rails-anything rules --add`).
