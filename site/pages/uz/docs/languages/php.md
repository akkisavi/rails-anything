---
title: "PHP va Laravel'dan Ruby'ga"
description: "PHP va Laravel konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# PHP va Laravel'dan Ruby'ga

Recorder: ko'p tilli PHP adapteri (funksiyalar va static metodlar yaratilgan driver orqali chaqiriladi). `analyze` Laravel route'larini (`Route::get`) topadi.

## Laravel'dan Rails'ga (ular yaqin qarindosh)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` prefiksini saqlang) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + yozilgan body bilan `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout'lar (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model, munosabatlar, scope'lar, cast'lar | ActiveRecord model, assotsiatsiyalar, scope'lar, `attribute`/serializer'lar |
| Migratsiyalar | Rails migratsiyalari, avval mavjud jadvallarni saqlang (ADR) |
| Form Request'lar / `$request->validate([...])` | model validatsiyasi yoki form object |
| Middleware | `before_action` / Rack middleware |
| Queue / Job'lar | Active Job + Solid Queue |
| Mailable'lar | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze auth | Rails autentifikatsiya generatori; bcrypt hash'lar o'tkaziladi (`$2y$` -> `$2a$`) |

## Konstruksiyalar

- **Xatolar**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; ilovaning o'z istisnolari nomlarini saqlaydi.
- **Massivlar tartiblangan map'lardir**: `0..n-1` kalitli PHP massivi JSON ro'yxati; oraliqlar bo'lsa (`unset` yoki `array_filter`dan keyin) JSON object bo'ladi. Yozuv ro'yxat ko'rsatsa `array_values` semantikasidan (`values`) foydalaning.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` `0`, `"0"`, `""`, `[]`, `null` uchun true.
- **Satrlar**: `strlen` baytlarni (`bytesize`); `mb_strlen` belgilarni (`length`) sanaydi. `.` bilan birlashtirish -> interpolatsiya.

## Nozik jihatlar

- **Bo'sh taqqoslash** (`==`, strict bo'lmagan `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Yozilgan holat tur o'zgarishiga bog'liq bo'lgan joyda uni aniq ko'chiring.
- **Yaxlitlash**: `round(2.5) == 3` va `round(-2.5) == -3` (yarim noldan uzoqqa), Ruby `round` kabi. `intdiv` nol tomon yaxlitlaydi; `%` bo'linuvchi ishorasini oladi (`remainder`); `/` aniq bo'linsa int (`4 / 2 === 2`), aks holda float qaytaradi.
- **Int toshishi** bildirmasdan float'ga aylanadi.
- `json_encode` standart bo'yicha `/`ni `\/`, unicode'ni `\uXXXX` sifatida escape qiladi: body matni farq qiladi, ammo tahlil qilingan JSON bir xil (replay tahlil qilingan JSON'ni solishtiradi).
- PHP 8'dan oldin `sort`, `usort` barqaror emas.
