---
title: "من Go إلى Ruby"
description: "كيف تُقابَل بُنى Go بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Go إلى Ruby

أداة التسجيل: محوّل Go متعدد اللغات (driver مولَّد لكل دالة، و`go build`). الأطر: يعثر `analyze`
على مسارات net/http وGin وEcho وFiber وchi.

## البُنى

- **الأخطاء كقيم**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (تعامل أداة التسجيل الخطأ المُرجَع غير الـ nil على أنه raise). أخطاء الـ sentinel (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. و`panic` -> `raise` (RuntimeError).
- **القيم المُرجَعة المتعددة** -> مصفوفة أو `Data.define` صغير، ما لم تكن القيمة الثانية هي الخطأ.
- **القيم الصفرية**: الـ `int` غير المضبوط قيمته `0`، والـ `string` قيمته `""`، والـ slice الذي قيمته nil يتحول في JSON إلى `null` بينما
  يتحول الـ slice الفارغ إلى `[]`. طابِق JSON المسجَّل بدقة تامة.
- **Structs** -> `Data.define` / `Struct`؛ وتحدد وسوم JSON (`json:"user_id,omitempty"`) المفاتيح
  وما إذا كانت القيم الصفرية تُحذف: انقل `omitempty` باستخدام `compact` أو فحوص صريحة.
- **Maps**: ترتيب التكرار عشوائي في Go؛ وتُظهر أداة التسجيل ترتيبًا مفروزًا أو مشوّشًا. رتّب
  قبل الإخراج حيثما جاءت مخرجات الأصل من map.
- **Goroutines/channels** -> كود تسلسلي، أو Active Job عندما كانت عملًا في الخلفية.
- **Handlers**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. وفي Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. ويكتب `http.Error(w, msg, 400)`
  `msg + "\n"` بصيغة text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql وsqlx وGORM** -> ActiveRecord على الجداول نفسها.

## الفخاخ

- **أنواع الأعداد الصحيحة**: `int32`/`int64`/`uint8` تتجاوز حدودها وتلتف (wrap)؛ وRuby لا يفعل ذلك أبدًا. انقل الالتفاف فقط
  حيث تصل إليه حالة مسجَّلة. القسمة الصحيحة تقتطع نحو الصفر (`-7 / 2 == -3`): بينما Ruby
  يقرّب نحو الأسفل؛ استخدم `.fdiv(b).truncate`. و`%` يأخذ إشارة المقسوم: `remainder`.
- **التقريب**: `math.Round(-2.5) == -3` (النصف بعيدًا عن الصفر) مثل `round` في Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **النصوص بايتات**: يعدّ `len(s)` البايتات، و`s[i]` بايت، و`for i, r := range s` يمر على الـ runes.
  أما `length` في Ruby فيعدّ المحارف: استخدم `bytesize` / `byteslice` حيث يستخدم الأصل البايتات.
- **`strings.Title` و`strings.ToUpper`** تدعمان Unicode مثل `upcase` في Ruby؛ و`strings.Fields`
  -> `split` (بلا وسيط).
- **الأعداد العشرية في JSON**: تكتب Go القيمة `1` لـ float64 يحمل 1.0؛ وتُظهرها التسجيلات كعدد صحيح.
- **time.Time** يتحول إلى RFC 3339 مع النانوثواني: استخدم `iso8601(9)` واحذف الأصفار اللاحقة كما تفعل Go.
