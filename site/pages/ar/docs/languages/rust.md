---
title: "من Rust إلى Ruby"
description: "كيف تُقابَل بُنى Rust بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Rust إلى Ruby

أداة التسجيل: محوّل Rust متعدد اللغات (rustc + driver مولَّد). الدوال العامة قابلة للتسجيل.
يعثر `analyze` على مسارات Axum وActix.

## البُنى

- **`Result<T, E>`**: القيمة `Err(e)` تعادل raise. قابِل متغيرات enum الأخطاء بـ classes أخطاء في Ruby
  (`class ParseError < StandardError`) أو بـ `ArgumentError` للمدخلات غير الصالحة. `panic!`/`unwrap` على
  `None` -> استخدم raise فقط حيث تُظهره حالة مسجَّلة.
- **`Option<T>`** -> `nil`؛ `unwrap_or(d)` -> `|| d` (أو فحص nil صريح عندما تكون false قيمة صالحة)؛
  `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` أو classes؛ والـ traits -> modules (duck typing)؛ والـ enums التي تحمل بيانات
  -> `Data.define` لكل متغير + `case ... in`.
- **المكرّرات (Iterators)**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`؛ `fold` -> `reduce`؛
  `zip` و`enumerate` -> `zip` و`each_with_index`؛ `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` مع `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`؛ والـ extractors (`Path`، `Query`، `Json`) -> `params`.
- **serde**: يحدد `#[serde(rename_all = "camelCase")]` و`skip_serializing_if` مفاتيح JSON.

## الفخاخ

- **أنواع الأعداد الصحيحة** تلتف في بنيات release (و`wrapping_*` صراحةً)، وتنفّذ panic في debug: ويُظهر
  التسجيل أيّهما يحدث. Ruby لا يتجاوز الحدود أبدًا. يقتطع `/` نحو الصفر (بينما Ruby يقرّب نحو الأسفل)؛
  و`%` يأخذ إشارة المقسوم (`remainder`)؛ و`rem_euclid` -> `%` للمقسوم عليه الموجب.
- **التقريب**: يقرّب `f64::round` النصف بعيدًا عن الصفر مثل Ruby؛ و`round_ties_even` ->
  `round(half: :even)`. ويقرّب `format!("{:.2}", x)` النصف إلى الزوجي على القيمة الثنائية.
- **النصوص**: يعدّ `len()` البايتات (`bytesize`)؛ ويعدّ `chars().count()` نقاط الترميز (`length`).
  التقطيع بإزاحات البايت ينفّذ panic عند حدود المحرف.
- ترتيب التكرار في **HashMap** عشوائي: رتّب حيث جاءت المخرجات من واحد منها؛ أما `BTreeMap` فمفروز.
- **تنسيق الأعداد العشرية**: `1.0_f64.to_string() == "1"`؛ وفي Ruby `1.0.to_s == "1.0"`.
