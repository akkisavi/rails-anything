---
title: "التسجيل وإعادة التشغيل"
description: "سجّل ما يجيب به كل طلب HTTP، بما في ذلك الآثار الجانبية، وأعد تشغيله عبر Rails."
---

# التسجيل وإعادة التشغيل

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

يقرأ أمر التشغيل `PORT` أو يستخدم `{port}` (و`--port` إذا كان المنفذ ثابتًا). تُكتشف مسارات GET
التي بلا معاملات من الكود؛ وكل ما عداها يأتي من `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` في كل سطر).

تحفظ كل حالة الحالة (status)، وعمليات إعادة التوجيه، وJSON، ونص الصفحة. **يُشغَّل كل طلب GET مرتين**:
القيم التي تتغير بين التشغيلين تصبح wildcards من نوع `[..]`.

## الآثار الجانبية

النسخة المنقولة التي تنسى خصم المبلغ من البطاقة أو إرسال الإيصال يجب أن تفشل:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

يوجّه `--effect-env NAME=KIND` إعداد التطبيق نفسه إلى بديل محلي يسجّل كل استدعاء:
`http` و`smtp` و`smtp_host` و`smtp_port`. يُشغَّل `--db-dump` بعد كل طلب ليس من نوع GET،
وتصبح صفوفه جزءًا من الحالة. تضبط إعادة التشغيل المتغيرات نفسها لتطبيق Rails، الذي يجب أن
يقرأها هو أيضًا.

## تطبيقات CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

اسرد الاستدعاءات في `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). يُشغَّل كل منها مرتين
في نسخة مؤقتة من المستودع؛ ورمز الخروج وstdout وstderr والملفات التي يكتبها هي الحالة.

## إعادة التشغيل

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

تُقارن الصفحات بنصها المرئي، فالـ markup جديد لكن كل عنوان وتسمية وسعر وحالة فارغة يجب أن
يبقى موجودًا. ويجب أن يتطابق JSON بدقة تامة.
