---
title: "من PHP وLaravel إلى Ruby"
description: "كيف تُقابَل بُنى PHP وLaravel بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من PHP وLaravel إلى Ruby

أداة التسجيل: محوّل PHP متعدد اللغات (تُستدعى الدوال والتوابع الساكنة عبر driver مولَّد).
يعثر `analyze` على مسارات Laravel (`Route::get`).

## من Laravel إلى Rails (إنهما قريبان جدًا)

| Laravel | Rails |
|---|---|
| `routes/web.php`، `routes/api.php` | `config/routes.rb` (حافظ على البادئة `/api`) |
| Controller + `Request $request` | إجراء controller + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` مع الـ body المسجَّل |
| Blade (`@extends`، `@section`، `@foreach`، `{{ }}`) | ERB layouts (`yield`/`content_for`)، `each`، `<%= %>` (frontend.md) |
| نموذج Eloquent، والعلاقات، والـ scopes، والـ casts | نموذج ActiveRecord، والـ associations، والـ scopes، و`attribute`/serializers |
| Migrations | Rails migrations، لكن حافظ على الجداول الموجودة أولًا (ADR) |
| Form Requests / `$request->validate([...])` | تحققات النموذج أو form object |
| Middleware | `before_action` / Rack middleware |
| Queues / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`، وcredentials، و`ENV` |
| مصادقة Sanctum / Breeze | مولّد المصادقة في Rails؛ وتجزئات bcrypt تنتقل كما هي (`$2y$` -> `$2a$`) |

## البُنى

- **الأخطاء**: `InvalidArgumentException` -> `ArgumentError`؛ `DivisionByZeroError` ->
  `ZeroDivisionError`؛ `RuntimeException` -> `RuntimeError`؛ واستثناءات التطبيق الخاصة تحتفظ
  بأسمائها.
- **المصفوفات خرائط مرتّبة**: مصفوفة PHP ذات المفاتيح `0..n-1` هي قائمة JSON؛ أما إذا كانت فيها فجوات
  (بعد `unset` أو `array_filter`) فتصبح كائن JSON. استخدم دلالات `array_values`
  (`values`) حيث يُظهر التسجيل قائمة.
- **null** -> `nil`؛ `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`؛ و`empty($x)` يكون true لـ
  `0` و`"0"` و`""` و`[]` و`null`.
- **النصوص**: يعدّ `strlen` البايتات (`bytesize`)؛ ويعدّ `mb_strlen` المحارف (`length`).
  الدمج بـ `.` -> استيفاء النصوص (interpolation).

## الفخاخ

- **المقارنة المرنة** (`==`، و`in_array` من دون strict): `"1" == 1`، `"abc" == 0` (PHP 7). انقل
  التحويل الضمني صراحةً حيث تعتمد عليه حالة مسجَّلة.
- **التقريب**: `round(2.5) == 3` و`round(-2.5) == -3` (النصف بعيدًا عن الصفر) مثل `round` في Ruby.
  يقتطع `intdiv` نحو الصفر؛ و`%` يأخذ إشارة المقسوم (`remainder`)؛ و`/` يُرجع int عندما تكون القسمة
  تامة (`4 / 2 === 2`) وfloat في غير ذلك.
- **تجاوز int** يتحول إلى float بصمت.
- يهرّب `json_encode` الرمز `/` إلى `\/` ومحارف unicode إلى `\uXXXX` افتراضيًا: نص الـ body يختلف لكن
  JSON بعد تحليله متساوٍ (إعادة التشغيل تقارن JSON بعد تحليله).
- `sort` و`usort` ليسا مستقرّين قبل PHP 8.
