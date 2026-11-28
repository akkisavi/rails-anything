---
title: "از PHP و Laravel به Ruby"
description: "نگاشت ساختارهای PHP و Laravel به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از PHP و Laravel به Ruby

ضبط‌کننده: آداپتور چندزبانه PHP (توابع و متدهای ایستا از طریق درایور تولیدشده فراخوانی می‌شوند).
مسیرهای Laravel ‏(`Route::get`) را `analyze` پیدا می‌کند.

## از Laravel به Rails (بسیار شبیه‌اند)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (پیشوند `/api` را حفظ کنید) |
| Controller + `Request $request` | اکشن controller + ‏`params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` با بدنه ضبط‌شده |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | قالب ERB ‏(`yield`/`content_for`), ‏`each`, ‏`<%= %>` ‏(frontend.md) |
| مدل، رابطه، scope و cast در Eloquent | مدل ActiveRecord، association، scope، ‏`attribute`/serializer |
| Migration | migrationهای Rails، اما ابتدا جدول‌های موجود را حفظ کنید (ADR) |
| Form Request / `$request->validate([...])` | اعتبارسنجی مدل یا شیء فرم |
| Middleware | `before_action` / middleware در Rack |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`، اطلاعات محرمانه، ‏`ENV` |
| احراز هویت Sanctum / Breeze | مولد احراز هویت Rails؛ هش bcrypt قابل انتقال است (`$2y$` -> `$2a$`) |

## ساختارها

- **خطاها**: ‏`InvalidArgumentException` -> ‏`ArgumentError`؛ ‏`DivisionByZeroError` ->
  `ZeroDivisionError`؛ ‏`RuntimeException` -> ‏`RuntimeError`؛ خطاهای خود برنامه نامشان را
  حفظ می‌کنند.
- **آرایه‌ها map مرتب‌اند**: آرایه PHP با کلیدهای `0..n-1` یک فهرست JSON است؛ با فاصله در کلیدها
  (پس از `unset` یا `array_filter`) به شیء JSON تبدیل می‌شود. جایی که ضبط فهرست نشان می‌دهد از رفتار `array_values`
  (`values`) استفاده کنید.
- **null** -> ‏`nil`؛ ‏`isset($a['k'])` -> ‏`a.key?("k") && !a["k"].nil?`؛ ‏`empty($x)` برای
  `0`, `"0"`, `""`, `[]`, `null` درست است.
- **رشته‌ها**: ‏`strlen` بایت‌ها (`bytesize`)؛ ‏`mb_strlen` کاراکترها (`length`) را می‌شمارد.
  اتصال با `.` -> درون‌یابی.

## دام‌ها

- **مقایسه غیردقیق** (`==`, `in_array` بدون strict): ‏`"1" == 1`, `"abc" == 0` ‏(PHP 7). جایی که مورد ضبط‌شده
  به تبدیل وابسته است آن را صریح منتقل کنید.
- **گرد کردن**: ‏`round(2.5) == 3` و `round(-2.5) == -3` (نیمه دور از صفر) مانند `round` در Ruby.
  ‏`intdiv` به سمت صفر قطع می‌کند؛ ‏`%` علامت مقسوم را می‌گیرد (`remainder`)؛ ‏`/` اگر تقسیم دقیق باشد صحیح
  (`4 / 2 === 2`) و در غیر این صورت float می‌دهد.
- **سرریز صحیح** بی‌صدا به float تبدیل می‌شود.
- `json_encode` به طور پیش‌فرض `/` را به `\/` و unicode را به `\uXXXX` escape می‌کند: متن بدنه متفاوت است اما
  JSON تجزیه‌شده برابر است (replay، JSON تجزیه‌شده را مقایسه می‌کند).
- `sort`, `usort` پیش از PHP 8 پایدار نیستند.
