---
title: "إعداد الوكيل"
description: "أضف skill الخاص بـ Ruby Anything وخادم MCP إلى Claude Code وCodex وCursor وGemini CLI وOpenCode وWindsurf وGitHub Copilot وCline."
---

# إعداد الوكيل

```sh
ruby-anything setup
```

يضيف `setup` الـ skill وخادم MCP إلى **Claude Code وCodex وCursor وGemini CLI وOpenCode وWindsurf وGitHub Copilot وCline**.
أعد تشغيل الوكيل بعد ذلك ليتعرّف عليهما.

## أي عميل MCP آخر

شغّل الخادم بنفسك:

```sh
ruby-anything mcp
```

يعرض الخادم كل خطوة على شكل أداة؛ راجع [أدوات MCP](/ar/docs/reference/mcp-tools).

## كإضافة (plugin) لـ Claude Code

```sh
claude plugin marketplace add akkisavi/ruby-anything
claude plugin install ruby-anything@ruby-anything
```

## ما الذي يفعله الـ skill

يستجوبك الـ skill حول القرارات (قاعدة البيانات، والمصادقة، ومعيار التكافؤ، والانتقال النهائي)
ويدوّنها على شكل ADRs، ويتوقف عند نقاط التحقق التي تختارها، ويتوقف ليسألك عندما لا تُنتج ثلاث
محاولات أي حالة متطابقة جديدة. التصحيحات التي تجريها تصبح قواعد تلتزم بها كل قطعة لاحقة
(`ruby-anything rules --add`).
