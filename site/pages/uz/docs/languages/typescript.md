---
title: "TypeScript va JavaScript'dan Ruby'ga"
description: "TypeScript va JavaScript konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# TypeScript va JavaScript'dan Ruby'ga

Recorder: Node adapteri (modullar import qilinadi; TypeScript avval transpilatsiya qilinadi). `analyze` Express, Fastify, Koa, NestJS route'larini topadi; React/Vue/Angular/Svelte/Next.js sahifalari ERB view'larga aylanadi (frontend.md'ni o'qing).

## Konstruksiyalar

- **Xatolar**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (yoki ArgumentError); maxsus `class X extends Error` -> `class X < StandardError`. Rad etilgan promise istisnodir.
- **null / undefined** -> `nil`. `undefined` tutgan object kaliti `JSON.stringify`dan yo'qoladi; Rails `render json:`da `nil` qiymatlari `null` bo'lib qoladi. Asl kod undefined kalitlar yo'qolishiga tayangan joyda `compact` ishlating.
- **Sonlar**: bitta `number` turi. Yozuvlarda butun natijalar int, kasrli natijalar float bo'lib qaytadi. `Number.isInteger(5.0)` true. Yozuv int ko'rsatganda `Integer` qaytaring.
- **Rostlik**: JS'da `0`, `""`, `NaN`, `null`, `undefined` false; Ruby'da faqat `nil`/`false`. `x || default` -> satrlar uchun `x.presence || default`, sonlar uchun nolni aniq tekshiring. `??` -> `x.nil? ? default : x`.
- **Massivlar**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. Taqqoslovchisiz `arr.sort()` **satr sifatida** saralaydi (`[10, 9, 1].sort() == [1, 10, 9]`): `sort_by(&:to_s)`ga ko'chiring. `sort((a, b) => a - b)` -> `sort`.
- **Object'lar** kiritish tartibini saqlaydi, butun songa o'xshash kalitlardan tashqari: JS ularni boshida o'sish tartibida qo'yadi. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Satrlar**: `length` va indekslar UTF-16 kod birliklarini sanaydi: emoji 2. Ruby kod nuqtalarini sanaydi. Emoji yoki astral belgilar uzunlik, slice yoki indeksga ta'sir qilsa, yozilgan holatlar ko'rsatadi; uzunlikni moslash uchun `s.encode("UTF-16LE").bytesize / 2` ishlating. `substring` teskari argumentlarni almashtiradi; `slice` manfiylarni oladi. `toUpperCase` `upcase` kabi locale'ga bog'liq emas.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (ikkalasida 302); middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` zanjirlari oddiy ketma-ket chaqiruvlarga aylanadi; I/O ustida `Promise.all` -> ketma-ket yoki faqat ADR'da kechikish muhim deyilsa thread'lar.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord modellari; Mongo hujjatlari sxema qarori (ADR) yoki mongoid gem'ini talab qiladi.

## Nozik jihatlar

- **Yaxlitlash**: `Math.round(-2.5) == -2` (yarim +cheksizlik tomon); Ruby `-2.5.round == -3`. `(x + 0.5).floor` ishlating. `toFixed(2)` ikkilik qiymatni yaxlitlaydi: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` ham shunday, ammo `1.005.round(2) == 1.01`: `format` ishlating.
- **Butun son bo'linishi**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` pastga, `Math.trunc` nol tomon yaxlitlaydi (manfiy sonlarda farq qiladi). `%` bo'linuvchi ishorasini oladi (`-7 % 2 == -1`); Ruby bo'luvchi ishorasini (`1`): `remainder` ishlating.
- **Regex**: `u` bayrog'i yo'q bo'lsa `\w` ASCII (Ruby kabi). `/g` bilan `.test()` chaqiruvlar orasida `lastIndex` holatini saqlaydi: xatoni faqat yozilgan bo'lsa ko'chiring.
- **Sanalar**: `new Date(y, m, d)` oylari 0 dan boshlanadi; faqat sanadan iborat satr uchun `Date.parse` UTC.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` xato chiqaradi: `"12px".to_i` ishlating (ammo `parseInt` `NaN` qaytarsa `to_i` 0 qaytaradi).
- **`==` turga majburiy o'tkazishi** (`"1" == 1`): yozilgan holat bog'liq bo'lgan joyda o'zgarishni aniq ko'chiring.
