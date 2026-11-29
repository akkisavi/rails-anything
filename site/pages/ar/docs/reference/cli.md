---
title: "CLI"
description: "كل أوامر ruby-anything."
---

# CLI

| الأمر | ما يفعله |
|---|---|
| `ruby-anything go [-- <start command>]` | ينقل عملية الترحيل إلى مرحلتها التالية ويكتب `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | أين توقفت عملية الترحيل: المرحلة والخطوة التالية والوحدات المفتوحة (للقراءة فقط؛ شغّله أولًا في جلسة جديدة) |
| `ruby-anything analyze <repo>` | الخطة: المسارات والقوالب والدوال على دفعات، والاعتماديات والقرارات |
| `ruby-anything bridge <repo> <unit>` | هيكل Ruby لدالة واحدة في `app/services` |
| `ruby-anything record <repo> <unit>` | يسجّل الدالة الأصلية على حالات حدّية، `--inputs`، `--from-tests -- <test cmd>`، `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | يعيد تشغيل الحالات على نسخة Ruby المنقولة (يجب أن تكون N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | الاكتمال يعني نجاح gate |
| `ruby-anything rules <repo> [--add "<rule>"]` | السلوك الذي صحّحته، تلتزم به كل قطعة لاحقة |
| `ruby-anything drift <repo>` | هل تغيّر الأصل منذ تسجيله؟ |
| `ruby-anything app record <repo> --http -- <start command>` | يسجّل الأصل بأكمله عبر HTTP (`--effect-env` و`--db-dump` للآثار الجانبية) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | يسجّل أداة CLI |
| `ruby-anything app front-door <repo>` | تطبيق Rails يمرّر عبر proxy المسارات التي لم تُنقل بعد |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | يسلّم مسارًا إلى Rails (`--command <name>` لأداة CLI) |
| `ruby-anything app replay <repo>` | يعيد تشغيل كل حالة HTTP عبر Rails (`--original`، `--case`) |
| `ruby-anything app status <repo>` | معدل الرجوع، والمسارات المربوطة، والوحدات المكتملة |
| `ruby-anything app lift <repo>` | يزيل الـ proxy عندما لا يعود أي شيء إلى الأصل |
| `ruby-anything setup \| doctor \| mcp` | التثبيت للوكلاء، وفحص بيئات التشغيل، وخادم MCP |
