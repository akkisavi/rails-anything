---
title: "PHP və Laravel-dən Ruby-yə"
description: "PHP və Laravel konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# PHP və Laravel-dən Ruby-yə

Recorder: çoxdilli PHP adapteri (funksiyalar və statik metodlar yaradılmış driver ilə çağırılır). `analyze` Laravel marşrutlarını (`Route::get`) tapır.

## Laravel-dən Rails-ə (yaxın qohumdurlar)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` prefiksini saxlayın) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + qeydə alınmış gövdə ilə `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout-ları (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model, relations, scopes, casts | ActiveRecord model, associations, scopes, `attribute`/serializer-lər |
| Miqrasiyalar | Rails miqrasiyaları, lakin əvvəlcə mövcud cədvəlləri saxlayın (ADR) |
| Form Requests / `$request->validate([...])` | model yoxlamaları və ya form obyekti |
| Middleware | `before_action` / Rack middleware |
| Növbələr / Job-lar | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze autentifikasiyası | Rails autentifikasiya generatoru; bcrypt heşləri köçürülür (`$2y$` -> `$2a$`) |

## Konstruksiyalar

- **Xətalar**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; tətbiqin öz xətaları adlarını saxlayır.
- **Massivlər sıralı map-lardır**: `0..n-1` açarlı PHP massivi JSON siyahısıdır; boşluqlar olduqda (`unset` və ya `array_filter` sonra) JSON obyektinə çevrilir. Qeyd siyahı göstərdikdə `array_values` semantikasından (`values`) istifadə edin.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` `0`, `"0"`, `""`, `[]`, `null` üçün true olur.
- **Sətirlər**: `strlen` baytları (`bytesize`); `mb_strlen` simvolları (`length`) sayır. `.` ilə birləşdirmə -> interpolasiya.

## Diqqət ediləcək məqamlar

- **Qeyri-ciddi müqayisə** (`==`, strict olmayan `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Qeydə alınmış hal tip çevirməsindən asılı olduqda bunu açıq şəkildə köçürün.
- **Yuvarlaqlaşdırma**: `round(2.5) == 3` və `round(-2.5) == -3` (yarımlar sıfırdan uzağa), Ruby `round` kimi. `intdiv` sıfıra doğru kəsir; `%` bölünənin işarəsini alır (`remainder`); `/` nəticə dəqiqdirsə tam ədəd (`4 / 2 === 2`), əks halda float qaytarır.
- **Int daşması** səssizcə float-a çevrilir.
- `json_encode` standart olaraq `/` işarəsini `\/`, unicode-u `\uXXXX` kimi escape edir: gövdə mətni fərqlənir, lakin parse edilmiş JSON eynidir (replay parse edilmiş JSON-u müqayisə edir).
- `sort`, `usort` PHP 8-dən əvvəl stabil deyil.
