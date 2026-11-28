---
title: "از Python به Ruby"
description: "نگاشت ساختارهای Python به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Python به Ruby

ضبط‌کننده: آداپتور Python (توابع وارد و فراخوانی می‌شوند؛ کد سطح بالا اجرا می‌شود).
چارچوب‌ها: مسیرهای Flask، FastAPI و Django را `analyze` پیدا می‌کند.

## ساختارها

- **خطاها**: ‏`raise ValueError(...)` -> ‏`raise ArgumentError, "..."`؛ ‏`KeyError` -> ‏`KeyError`؛
  `IndexError` -> ‏`IndexError`؛ ‏`TypeError` -> ‏`TypeError`؛ کلاس‌های خطای خود برنامه ->
  `class Name < StandardError` با همان نام.
- **None** -> ‏`nil`؛ پارامترهای `Optional[T]` به طور پیش‌فرض `nil` هستند. ‏`x or default` تنها زمانی
  یکسان عمل می‌کند که `x` هیچ‌گاه `0`، ‏`""`، ‏`[]` یا `{}` نباشد: Python آن‌ها را false می‌داند اما Ruby نه. از
  `x.presence || default` یا بررسی صریح استفاده کنید.
- **ارزش منطقی**: ‏`if items:` -> ‏`if items.any?` (یا `unless items.empty?`)؛ ‏`if s:` ->
  `unless s.empty?`؛ ‏`if n:` -> ‏`unless n.zero?`.
- **Comprehension** -> ‏`map` / ‏`select` / ‏`filter_map` / ‏`each_with_object`؛ ‏`dict(zip(a, b))` ->
  `a.zip(b).to_h`؛ ‏`enumerate` -> ‏`each_with_index`؛ ‏`sorted(x, key=f)` -> ‏`sort_by` (در هر دو
  پایدار)؛ ‏`sum` -> ‏`sum`.
- **رشته‌ها**: ‏`len`، برش و نمایه‌ها مانند `String#length`/`[]` در Ruby نقاط کد را می‌شمارند؛ ‏`s[a:b]`
  -> ‏`s[a...b]`؛ ‏`s[-1]` یکسان کار می‌کند؛ f-string -> درون‌یابی؛ ‏`str.split()` بدون آرگومان
  -> ‏`split` (هر دو فاصله‌ها را ادغام می‌کنند) اما `split(" ")` متفاوت است: Python رشته خالی را نگه می‌دارد؛
  `split(" ")` در Ruby شبیه awk است؛ از `split(/ /, -1)` استفاده کنید.
- **دیکشنری‌ها** مانند hashهای Ruby ترتیب درج را نگه می‌دارند. کلیدهای رشته‌ای هنگام رسیدن به JSON رشته
  (`"name"`) می‌مانند، نه symbol.
- **کلاس‌ها**: dataclass -> ‏`Struct` / ‏`Data.define` یا کلاس عادی؛ ‏`@property` -> متد خواندن؛
  `__eq__`/`__hash__` -> ‏`==`/`eql?`/`hash`.
- **Django/Flask**: view -> اکشن controller؛ ‏`request.args` -> ‏`params`؛ ‏`jsonify(x)` ->
  `render json: x`؛ ‏`abort(404)` -> ‏`head :not_found` (یا بدنه خطای اصلی)؛ Django ORM ->
  ActiveRecord (`filter` -> ‏`where`, `exclude` -> ‏`where.not`, `get` -> ‏`find_by!`,
  `select_related` -> ‏`includes`).

## دام‌ها

- **گرد کردن**: ‏`round(2.5) == 2` (نیمه به زوج). در Ruby ‏`2.5.round == 3`. از `round(half: :even)` استفاده کنید.
  ‏`round(x, 2)` نیز نیمه را روی مقدار دودویی به زوج گرد می‌کند: ‏`round(2.675, 2) == 2.67`.
- **تقسیم**: ‏`/` همیشه float برمی‌گرداند (`7 / 2 == 3.5`, `4 / 2 == 2.0`)؛ در Ruby ‏`7 / 2 == 3`.
  از `fdiv` یا `/ 2.0` استفاده کنید. ‏`//` به پایین گرد می‌کند: ‏`-7 // 2 == -4` مانند `-7 / 2` در Ruby.
- **باقی‌مانده** در هر دو زبان علامت مقسوم‌علیه را می‌گیرد (`-7 % 2 == 1`): یکسان است.
- **عدد صحیح و float**: ‏`diff` تفاوت `2` و `2.0` را تشخیص می‌دهد؛ تابعی که `x / 2` را برمی‌گرداند حتی برای `x`
  زوج، float می‌دهد.
- **اعداد صحیح بزرگ** در هیچ‌یک سرریز نمی‌کنند: یکسان است.
- **`str.isalpha`/`isdigit`** از Unicode آگاه‌اند؛ ‏`/[[:alpha:]]/` در Ruby نیز چنین است اما `/[a-z]/` نه.
- **Regex**: در Python ‏`\w` و `\d` حروف و ارقام Unicode را تطبیق می‌دهند؛ در Ruby فقط ASCII هستند. هنگام کار با متن غیر ASCII از
  `\p{Word}` / ‏`\p{Nd}` یا `[[:alnum:]_]` استفاده کنید. ‏`re.match` فقط ابتدا را مقید می‌کند
  (`\A` در Ruby)؛ ‏`re.fullmatch` -> ‏`\A...\z`.
- **مرتب‌سازی انواع مختلط** در Python خطای `TypeError` و در Ruby خطای `ArgumentError` می‌دهد.
- **آرگومان‌های پیش‌فرض تغییرپذیر** (`def f(x=[])`) وضعیت را میان فراخوانی‌ها به اشتراک می‌گذارند؛ فقط زمانی این خطا را منتقل کنید که
  مورد ضبط‌شده آن را نشان دهد.
- **ساعت و تصادف**: آن‌ها را ثابت کنید (زمان را به عنوان ورودی بدهید) یا درباره wildcardها از کاربر بپرسید.
