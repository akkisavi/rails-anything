---
title: "CLI"
description: "كل أوامر rails-anything."
---

# CLI

| الأمر | ما يفعله |
|---|---|
| `rails-anything go [-- <start command>]` | ينقل عملية الترحيل إلى مرحلتها التالية ويكتب `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | أين توقفت عملية الترحيل: المرحلة والخطوة التالية والوحدات المفتوحة (للقراءة فقط؛ شغّله أولًا في جلسة جديدة) |
| `rails-anything analyze <repo>` | الخطة: المسارات والقوالب والدوال على دفعات، والاعتماديات والقرارات |
| `rails-anything bridge <repo> <unit>` | هيكل Ruby لدالة واحدة في `app/services` |
| `rails-anything record <repo> <unit>` | يسجّل الدالة الأصلية على حالات حدّية، `--inputs`، `--from-tests -- <test cmd>`، `--pin-clock` |
| `rails-anything diff <repo> <unit>` | يعيد تشغيل الحالات على نسخة Ruby المنقولة (يجب أن تكون N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | الاكتمال يعني نجاح gate |
| `rails-anything rules <repo> [--add "<rule>"]` | السلوك الذي صحّحته، تلتزم به كل قطعة لاحقة |
| `rails-anything drift <repo>` | هل تغيّر الأصل منذ تسجيله؟ |
| `rails-anything app record <repo> --http -- <start command>` | يسجّل الأصل بأكمله عبر HTTP (`--effect-env` و`--db-dump` للآثار الجانبية) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | يسجّل أداة CLI |
| `rails-anything app front-door <repo>` | تطبيق Rails يمرّر عبر proxy المسارات التي لم تُنقل بعد |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | يسلّم مسارًا إلى Rails (`--command <name>` لأداة CLI) |
| `rails-anything app replay <repo>` | يعيد تشغيل كل حالة HTTP عبر Rails (`--original`، `--case`) |
| `rails-anything app status <repo>` | معدل الرجوع، والمسارات المربوطة، والوحدات المكتملة |
| `rails-anything app lift <repo>` | يزيل الـ proxy عندما لا يعود أي شيء إلى الأصل |
| `rails-anything setup \| doctor \| mcp` | التثبيت للوكلاء، وفحص بيئات التشغيل، وخادم MCP |
