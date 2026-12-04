---
title: "Front door وwire"
description: "ضع Rails أمام التطبيق الأصلي وانقل المسارات إليه واحدًا تلو الآخر."
---

# Front door وwire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

ينشئ `front-door` تطبيق Rails في `rails/`، ويضيف daisyUI، ويثبّت Rack middleware صغيرًا يمرّر كل
طلب لا يملكه Rails إلى الأصل (`RAILS_ANYTHING_ORIGINAL_URL`).

**معدل الرجوع (fallback rate)** هو نسبة الحالات المسجَّلة التي لا يزال الأصل يجيب عنها. وهو ينخفض
فقط.

## ربط مسار

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

مسار واحد لكل method وpath (استخدم `ANY /admin/*` لبادئة). لكل مسار مربوط مفتاح إيقاف:
`RAILS_ANYTHING_UNIT_<NAME>=original` يعيده إلى الأصل.

لكل مسار: انقل الوحدات التي يستدعيها، والنموذج الذي يعمل على الجدول نفسه، وإجراء الـ controller
بالـ path نفسه والـ params وأكواد الحالة وعمليات إعادة التوجيه وبنية JSON نفسها، ثم الـ view. اربطه،
ويجب أن يعود `app replay` إلى 100% مع معدل رجوع أقل.

## أدوات CLI

الـ front door لأداة CLI هو `rails/bin/<name>`: الأمر المربوط باستخدام `app wire <repo> <unit> --command
<name>` يعمل في Rails، وكل استدعاء آخر يشغّل الأصل.

## الحالة

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```
