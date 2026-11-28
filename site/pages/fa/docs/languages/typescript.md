---
title: "از TypeScript و JavaScript به Ruby"
description: "نگاشت ساختارهای TypeScript و JavaScript به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از TypeScript و JavaScript به Ruby

ضبط‌کننده: آداپتور Node (ماژول‌ها وارد می‌شوند؛ TypeScript ابتدا تبدیل می‌شود). چارچوب‌ها:
مسیرهای Express، Fastify، Koa و NestJS را `analyze` پیدا می‌کند؛ صفحات React/Vue/Angular/Svelte/Next.js
به viewهای ERB تبدیل می‌شوند (frontend.md را بخوانید).

## ساختارها

- **خطاها**: ‏`throw new Error(m)` -> ‏`raise m` ‏(RuntimeError)؛ ‏`TypeError` -> ‏`TypeError`؛
  `RangeError` -> ‏`RangeError` (یا ArgumentError)؛ کلاس سفارشی `class X extends Error` ->
  `class X < StandardError`. رد شدن promise معادل پرتاب خطاست.
- **null / undefined** -> ‏`nil`. کلید شیء با مقدار `undefined` از `JSON.stringify` حذف می‌شود؛
  مقادیر `nil` در `render json:` در Rails به صورت `null` باقی می‌مانند. جایی که اصل به حذف کلیدهای undefined
  وابسته است از `compact` استفاده کنید.
- **اعداد**: یک نوع `number` وجود دارد. نتایج صحیح در ضبط‌ها integer و نتایج کسری
  float هستند. ‏`Number.isInteger(5.0)` درست است. وقتی ضبط integer نشان می‌دهد `Integer` برگردانید.
- **ارزش منطقی**: ‏`0`, `""`, `NaN`, `null`, `undefined` در JS نادرست‌اند؛ در Ruby فقط `nil`/`false`.
  ‏`x || default` -> ‏`x.presence || default` برای رشته‌ها و بررسی صریح صفر برای اعداد. ‏`??` ->
  `x.nil? ? default : x`.
- **آرایه‌ها**: ‏`map/filter/reduce/find/some/every/includes` -> ‏`map/select/reduce/find/any?/all?/include?`.
  ‏`arr.sort()` بدون مقایسه‌کننده **مانند رشته** مرتب می‌کند (`[10, 9, 1].sort() == [1, 10, 9]`): آن را با
  `sort_by(&:to_s)` منتقل کنید. ‏`sort((a, b) => a - b)` -> ‏`sort`.
- **اشیا** ترتیب درج را حفظ می‌کنند، جز کلیدهای شبیه عدد صحیح که JS ابتدا به ترتیب صعودی می‌گذارد.
  گسترش `{...a, ...b}` -> ‏`a.merge(b)`. زنجیره اختیاری `a?.b` -> ‏`a&.dig(:b)` / ‏`&.`.
- **رشته‌ها**: ‏`length` و نمایه‌ها واحدهای UTF-16 را می‌شمارند: یک ایموجی ۲ است. Ruby نقاط کد را می‌شمارد.
  موارد ضبط‌شده اثر ایموجی یا کاراکترهای فراتر از BMP را بر طول، برش یا نمایه نشان می‌دهند؛ برای تطبیق طول از
  `s.encode("UTF-16LE").bytesize / 2` استفاده کنید. ‏`substring` آرگومان‌های معکوس را جابه‌جا می‌کند؛
  `slice` مقادیر منفی می‌پذیرد. ‏`toUpperCase` مانند `upcase` مستقل از locale است.
- **Express**: ‏`req.params` / ‏`req.query` / ‏`req.body` -> ‏`params`؛ ‏`res.status(201).json(x)` ->
  `render json: x, status: :created`؛ ‏`res.redirect(path)` -> ‏`redirect_to path` (در هر دو 302)؛
  middleware -> ‏`before_action` / middleware در Rack؛ ‏`express.static` -> ‏`public/`.
- **ناهمزمان**: زنجیره‌های `await` به فراخوانی ترتیبی تبدیل می‌شوند؛ ‏`Promise.all` برای I/O -> ترتیبی، یا
  فقط وقتی ADR تأخیر را مهم بداند thread.
- **Mongoose / Prisma / Sequelize / TypeORM** -> مدل‌های ActiveRecord؛ اسناد Mongo به
  تصمیم درباره schema ‏(ADR) یا gem به نام mongoid نیاز دارند.

## دام‌ها

- **گرد کردن**: ‏`Math.round(-2.5) == -2` (نیمه به سمت مثبت بی‌نهایت)؛ در Ruby ‏`-2.5.round == -3`. از
  `(x + 0.5).floor` استفاده کنید. ‏`toFixed(2)` مقدار دودویی را گرد می‌کند: ‏`(1.005).toFixed(2) == "1.00"`؛ در Ruby نیز
  `format("%.2f", 1.005) == "1.00"`، اما `1.005.round(2) == 1.01`: از `format` استفاده کنید.
- **تقسیم صحیح**: ‏`7 / 2 == 3.5`؛ ‏`Math.floor(7 / 2)` به پایین گرد می‌کند، ‏`Math.trunc` به سمت صفر قطع می‌کند
  (اعداد منفی متفاوت‌اند). ‏`%` علامت مقسوم (`-7 % 2 == -1`) و Ruby علامت
  مقسوم‌علیه (`1`) را می‌گیرد: از `remainder` استفاده کنید.
- **Regex**: نبود پرچم `u` یعنی `\w` از ASCII است (مانند Ruby). ‏`/g` با `.test()` وضعیت `lastIndex` را
  بین فراخوانی‌ها نگه می‌دارد: فقط در صورت ضبط، خطا را منتقل کنید.
- **تاریخ‌ها**: ماه‌های `new Date(y, m, d)` از 0 آغاز می‌شوند؛ ‏`Date.parse` برای رشته فقط تاریخ از UTC استفاده می‌کند.
- **parseInt("12px") == 12**؛ ‏`Integer("12px")` در Ruby خطا می‌دهد: از `"12px".to_i` استفاده کنید (اما `to_i` مقدار 0
  برمی‌گرداند جایی که `parseInt` مقدار `NaN` می‌دهد).
- **تبدیل ضمنی `==`** ‏(`"1" == 1`): وقتی مورد ضبط‌شده به آن وابسته است، تبدیل را صریح منتقل کنید.
