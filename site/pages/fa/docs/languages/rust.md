---
title: "از Rust به Ruby"
description: "نگاشت ساختارهای Rust به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Rust به Ruby

ضبط‌کننده: آداپتور چندزبانه Rust (‏rustc و یک درایور تولیدشده). توابع عمومی قابل ضبط‌اند.
مسیرهای Axum و Actix را `analyze` پیدا می‌کند.

## ساختارها

- **`Result<T, E>`**: ‏`Err(e)` معادل پرتاب خطاست. گونه‌های enum خطا را به کلاس‌های خطای Ruby
  (`class ParseError < StandardError`) یا برای ورودی نامعتبر به `ArgumentError` نگاشت کنید. ‏`panic!`/`unwrap` روی
  `None` -> فقط وقتی مورد ضبط‌شده نشان دهد خطا پرتاب کنید.
- **`Option<T>`** -> ‏`nil`؛ ‏`unwrap_or(d)` -> ‏`|| d` (یا بررسی صریح nil وقتی false یک مقدار است)؛
  `map`/`and_then` -> ‏`&.then`.
- **Struct و impl** -> ‏`Data.define` یا کلاس؛ trait -> ماژول (duck typing)؛ enum دارای داده
  -> ‏`Data.define` برای هر گونه + ‏`case ... in`.
- **تکرارکننده‌ها**: ‏`iter().filter().map().collect::<Vec<_>>()` -> ‏`select.map`؛ ‏`fold` -> ‏`reduce`؛
  `zip`, `enumerate` -> ‏`zip`, `each_with_index`؛ ‏`chunks(n)` -> ‏`each_slice(n)`.
- **Axum/Actix**: ‏`Json(x)` با `(StatusCode::CREATED, Json(x))` -> ‏`render json: x, status:
  :created`؛ استخراج‌کننده‌ها (`Path`, `Query`, `Json`) -> ‏`params`.
- **serde**: ‏`#[serde(rename_all = "camelCase")]`, `skip_serializing_if` کلیدهای JSON را تعیین می‌کنند.

## دام‌ها

- **انواع عدد صحیح** در build انتشار wrap می‌شوند (`wrapping_*` به‌صورت صریح)، در debug panic می‌کنند:
  ضبط نشان می‌دهد کدام رخ داده است. Ruby سرریز نمی‌کند. ‏`/` به سمت صفر قطع می‌کند (Ruby به پایین گرد می‌کند)؛
  `%` علامت مقسوم را می‌گیرد (`remainder`)؛ ‏`rem_euclid` -> ‏`%` برای مقسوم‌علیه مثبت.
- **گرد کردن**: ‏`f64::round` مانند Ruby نیمه را دور از صفر گرد می‌کند؛ ‏`round_ties_even` ->
  `round(half: :even)`. ‏`format!("{:.2}", x)` نیمه را روی مقدار دودویی به زوج گرد می‌کند.
- **رشته‌ها**: ‏`len()` بایت‌ها (`bytesize`)؛ ‏`chars().count()` نقاط کد (`length`) را می‌شمارد.
  برش با آفست بایت روی مرز کاراکتر panic می‌کند.
- ترتیب پیمایش **HashMap** تصادفی است: خروجی حاصل از آن را مرتب کنید؛ ‏`BTreeMap` مرتب است.
- **قالب float**: ‏`1.0_f64.to_string() == "1"`؛ Ruby ‏`1.0.to_s == "1.0"`.
