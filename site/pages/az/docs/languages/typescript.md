---
title: "TypeScript və JavaScript-dən Ruby-yə"
description: "TypeScript və JavaScript konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# TypeScript və JavaScript-dən Ruby-yə

Recorder: Node adapteri (modullar import edilir; TypeScript əvvəlcə transpile edilir). `analyze` Express, Fastify, Koa, NestJS marşrutlarını tapır; React/Vue/Angular/Svelte/Next.js səhifələri ERB view-larına çevrilir (frontend.md oxuyun).

## Konstruksiyalar

- **Xətalar**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (və ya ArgumentError); xüsusi `class X extends Error` -> `class X < StandardError`. Rədd edilmiş promise xəta atılmasıdır.
- **null / undefined** -> `nil`. `undefined` saxlayan obyekt açarı `JSON.stringify` nəticəsindən yox olur; `nil` dəyərləri Rails `render json:` nəticəsində `null` qalır. Orijinal undefined açarların yox olmasına güvəndikdə `compact` istifadə edin.
- **Ədədlər**: bir `number` tipi var. Tam nəticələr qeydlərdə int, kəsrli nəticələr float kimi qayıdır. `Number.isInteger(5.0)` true-dur. Qeyd tam ədəd göstərdikdə `Integer` qaytarın.
- **Həqiqilik**: JS-də `0`, `""`, `NaN`, `null`, `undefined` false sayılır; Ruby-də yalnız `nil`/`false`. `x || default` -> sətirlər üçün `x.presence || default`, ədədlər üçün açıq sıfır yoxlaması. `??` -> `x.nil? ? default : x`.
- **Massivlər**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. Müqayisə funksiyası olmayan `arr.sort()` **sətir kimi** sıralayır (`[10, 9, 1].sort() == [1, 10, 9]`): bunu `sort_by(&:to_s)` kimi köçürün. `sort((a, b) => a - b)` -> `sort`.
- **Obyektlər** daxil edilmə sırasını saxlayır, JS-in artan sıra ilə əvvələ qoyduğu tam ədədə bənzər açarlar istisnadır. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Sətirlər**: `length` və indekslər UTF-16 kod vahidlərini sayır: emoji 2-dir. Ruby kod nöqtələrini sayır. Emoji və ya astral simvollar uzunluğa, kəsməyə və ya indeksə çatdıqda qeydə alınmış hallar bunu göstərəcək; uzunluq uyğunluğu üçün `s.encode("UTF-16LE").bytesize / 2` istifadə edin. `substring` tərs arqumentləri dəyişir; `slice` mənfi dəyərləri qəbul edir. `toUpperCase` `upcase` kimi locale-dən asılı deyil.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (hər ikisində 302); middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` zəncirləri sadə ardıcıl çağırışlara çevrilir; I/O üzərində `Promise.all` -> ardıcıl işləmə və ya yalnız ADR-də gecikmə vacib sayıldıqda thread-lər.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord modelləri; Mongo sənədləri sxem qərarı (ADR) və ya mongoid gem tələb edir.

## Diqqət ediləcək məqamlar

- **Yuvarlaqlaşdırma**: `Math.round(-2.5) == -2` (yarımlar +sonsuzluğa doğru); Ruby `-2.5.round == -3`. `(x + 0.5).floor` istifadə edin. `toFixed(2)` ikilik dəyəri yuvarlaqlaşdırır: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` da eynidir, lakin `1.005.round(2) == 1.01`: `format` istifadə edin.
- **Tam ədəd bölməsi**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` aşağı yuvarlaqlaşdırır, `Math.trunc` kəsir (mənfi ədədlərdə fərqlənirlər). `%` bölünənin işarəsini alır (`-7 % 2 == -1`); Ruby bölənin işarəsini alır (`1`): `remainder` istifadə edin.
- **Regex**: `u` bayrağı yoxdursa `\w` ASCII-dir (Ruby kimi). `.test()` ilə `/g` çağırışlar arasında `lastIndex` vəziyyətini saxlayır: bu xətanı yalnız qeydə alınıbsa köçürün.
- **Tarixlər**: `new Date(y, m, d)` ayları 0-dan başlayır; yalnız tarixdən ibarət sətrin `Date.parse` nəticəsi UTC-dir.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` xəta atır: `"12px".to_i` istifadə edin (lakin `parseInt` `NaN` qaytardıqda `to_i` 0 qaytarır).
- **`==` tip çevirməsi** (`"1" == 1`): qeydə alınmış hal bundan asılı olduqda çevirməni açıq şəkildə köçürün.
