---
title: "PHP һәм Laravel-дан Ruby-га"
description: "PHP һәм Laravel конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# PHP һәм Laravel-дан Ruby-га

Recorder: күптелле PHP адаптеры (функцияләр һәм статик методлар ясалган driver аша чакырыла). `analyze` Laravel маршрутларын (`Route::get`) таба.

## Laravel-дан Rails-ка (алар якын туганнар)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` префиксын саклагыз) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + язылган body белән `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout-лары (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model, relations, scopes, casts | ActiveRecord model, associations, scopes, `attribute`/serializer-лар |
| Миграцияләр | Rails миграцияләре, ләкин башта булган таблицаларны саклагыз (ADR) |
| Form Requests / `$request->validate([...])` | модель тикшерүләре яки form объекты |
| Middleware | `before_action` / Rack middleware |
| Чиратлар / job-лар | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze аутентификациясе | Rails аутентификация генераторы; bcrypt хэшлары күчә (`$2y$` -> `$2a$`) |

## Конструкцияләр

- **Хаталар**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; кушымтаның үз хаталары исемнәрен саклый.
- **Массивлар — тәртипле map**: `0..n-1` ачкычлары булган PHP массивы JSON исемлеге; аралар булса (`unset` яки `array_filter` соң) JSON объектына әйләнә. Язма исемлек күрсәткәндә `array_values` семантикасын (`values`) кулланыгыз.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` `0`, `"0"`, `""`, `[]`, `null` өчен true була.
- **Юллар**: `strlen` байтларны (`bytesize`); `mb_strlen` символларны (`length`) саный. `.` белән тоташтыру -> интерполяция.

## Игътибар ителәсе үзенчәлекләр

- **Катгый булмаган чагыштыру** (`==`, strict булмаган `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Язылган очрак төр үзгәртүгә бәйле булса, аны ачык күчерегез.
- **Түгәрәкләү**: `round(2.5) == 3` һәм `round(-2.5) == -3` (яртылар нульдән еракка), Ruby `round` кебек. `intdiv` нульгә таба кисә; `%` бүленүченең тамгасын ала (`remainder`); `/` нәтиҗә төгәл булса int (`4 / 2 === 2`), югыйсә float кайтара.
- **Int ташуы** тавышсыз float-ка әйләнә.
- `json_encode` килешү буенча `/` тамгасын `\/`, unicode-ны `\uXXXX` итеп escape итә: body тексты төрле, ләкин эшкәртелгән JSON тигез (replay эшкәртелгән JSON-ны чагыштыра).
- `sort`, `usort` PHP 8-гә кадәр тотрыклы түгел.
