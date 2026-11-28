---
title: "PHP we Laravel-den Ruby-a"
description: "PHP we Laravel konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# PHP we Laravel-den Ruby-a

Recorder: köp dilli PHP adapteri (funksiýalar we static metodlar döredilen driver arkaly çagyrylýar). `analyze` Laravel route'laryny (`Route::get`) tapýar.

## Laravel-den Rails-e (olar ýakyn doganlar)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` prefiksini saklaň) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + ýazylan body bilen `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout'lar (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model, baglanyşyklar, scope'lar, cast'lar | ActiveRecord model, assosiasiýalar, scope'lar, `attribute`/serializer'ler |
| Migrasiýalar | Rails migrasiýalary, ýöne ilki bar tablisalary saklaň (ADR) |
| Form Request'ler / `$request->validate([...])` | model validasiýasy ýa-da form object |
| Middleware | `before_action` / Rack middleware |
| Queue / Job'lar | Active Job + Solid Queue |
| Mailable'lar | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze auth | Rails autentifikasiýa generatory; bcrypt hash'lary geçirilýär (`$2y$` -> `$2a$`) |

## Konstruksiýalar

- **Ýalňyşlyklar**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; programmanyň öz istisnalary atlaryny saklaýar.
- **Massiwler tertipli map'lardyr**: `0..n-1` açarly PHP massiwi JSON sanawy; boşluklar bolsa (`unset` ýa-da `array_filter`-den soň) JSON object bolýar. Ýazgy sanaw görkezende `array_values` semantikasyny (`values`) ulanyň.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` `0`, `"0"`, `""`, `[]`, `null` üçin true.
- **Setirler**: `strlen` baýtlary (`bytesize`); `mb_strlen` nyşanlary (`length`) sanaýar. `.` bilen birleşdirmek -> interpolasiýa.

## Näziklikler

- **Gowşak deňeşdirme** (`==`, strict däl `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Ýazylan ýagdaý görnüş üýtgetmegine bagly bolsa, ony açyk geçiriň.
- **Tegelemek**: `round(2.5) == 3` we `round(-2.5) == -3` (ýarym noldan daşlaşýar), Ruby `round` ýaly. `intdiv` nola tarap tegeleýär; `%` bölünijiniň alamatyny alýar (`remainder`); `/` takyk bölünse int (`4 / 2 === 2`), bolmasa float gaýtarýar.
- **Int daşmagy** duýdurmazdan float bolýar.
- `json_encode` adaty ýagdaýda `/`-ni `\/` we unicode-ny `\uXXXX` edip escape edýär: body teksti tapawutlanýar, emma seljerilen JSON deňdir (replay seljerilen JSON-y deňeşdirýär).
- PHP 8-den öň `sort`, `usort` durnukly däl.
