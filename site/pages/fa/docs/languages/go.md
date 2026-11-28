---
title: "از Go به Ruby"
description: "نگاشت ساختارهای Go به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Go به Ruby

ضبط‌کننده: آداپتور چندزبانه Go (درایور تولیدشده برای هر تابع، ‏`go build`). چارچوب‌ها:
مسیرهای net/http، Gin، Echo، Fiber و chi را `analyze` پیدا می‌کند.

## ساختارها

- **خطا به عنوان مقدار**: ‏`return 0, fmt.Errorf("bad input %q", s)` -> ‏`raise ArgumentError, ...`
  (ضبط‌کننده خطای بازگشتی غیر nil را به صورت raise گزارش می‌کند). خطاهای sentinel ‏(`var ErrNotFound =
  errors.New(...)`) -> ‏`class NotFound < StandardError`. ‏`panic` -> ‏`raise` ‏(RuntimeError).
- **چند مقدار بازگشتی** -> آرایه یا `Data.define` کوچک، مگر آنکه مقدار دوم خطا باشد.
- **مقادیر صفر**: ‏`int` تنظیم‌نشده برابر `0`، ‏`string` برابر `""` است، slice با nil به JSON ‏`null` و
  slice خالی به `[]` تبدیل می‌شود. JSON ضبط‌شده را دقیقاً تطبیق دهید.
- **Structها** -> ‏`Data.define` / ‏`Struct`؛ برچسب‌های JSON ‏(`json:"user_id,omitempty"`) کلیدها
  و حذف مقادیر صفر را تعیین می‌کنند: ‏`omitempty` را با `compact`/بررسی صریح منتقل کنید.
- **Mapها**: ترتیب پیمایش در Go تصادفی است؛ ضبط‌کننده ترتیب مرتب یا متغیر را نشان می‌دهد. هر جا خروجی اصلی از map آمده،
  پیش از خروجی مرتب کنید.
- **Goroutine/channel** -> کد ترتیبی یا Active Job برای کار پس‌زمینه.
- **Handlerها**: ‏`w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> ‏`render json: x, status:
  :created`. ‏Gin ‏`c.JSON(200, gin.H{...})` -> ‏`render json: {...}`. ‏`http.Error(w, msg, 400)` مقدار
  `msg + "\n"` را به صورت text/plain می‌نویسد: ‏`render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord روی همان جدول‌ها.

## دام‌ها

- **انواع عدد صحیح**: ‏`int32`/`int64`/`uint8` سرریز و wrap می‌شوند؛ Ruby هرگز. فقط جایی که مورد ضبط‌شده به آن می‌رسد
  wrap را منتقل کنید. تقسیم صحیح به سمت صفر قطع می‌کند (`-7 / 2 == -3`)؛ Ruby به پایین گرد می‌کند؛ از
  `.fdiv(b).truncate` استفاده کنید. ‏`%` علامت مقسوم را می‌گیرد: ‏`remainder`.
- **گرد کردن**: ‏`math.Round(-2.5) == -3` (نیمه دور از صفر) مانند `round` در Ruby.
  `math.RoundToEven` -> ‏`round(half: :even)`. ‏`fmt.Sprintf("%.2f")` -> ‏`format("%.2f")`.
- **رشته‌ها بایت‌اند**: ‏`len(s)` بایت‌ها را می‌شمارد، ‏`s[i]` یک بایت است، ‏`for i, r := range s` روی runeها پیمایش می‌کند.
  در Ruby ‏`length` کاراکترها را می‌شمارد: جایی که اصل از بایت استفاده می‌کند از `bytesize` / ‏`byteslice` استفاده کنید.
- **`strings.Title`, `strings.ToUpper`** مانند `upcase` در Ruby از Unicode آگاه‌اند؛ ‏`strings.Fields`
  -> ‏`split` (بدون آرگومان).
- **Float در JSON**: Go برای float64 حاوی 1.0 مقدار `1` می‌نویسد؛ ضبط آن را عدد صحیح نشان می‌دهد.
- **time.Time** به صورت RFC 3339 با نانوثانیه سریال می‌شود: ‏`iso8601(9)` و حذف صفرهای انتهایی مانند Go.
