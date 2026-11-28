---
title: "PHP ve Laravel'den Ruby'ye"
description: "PHP ve Laravel yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# PHP ve Laravel'den Ruby'ye

Recorder: polyglot PHP adapter'ı (fonksiyonlar ve static metotlar üretilen bir driver üzerinden
çağrılır). Laravel route'larını (`Route::get`) `analyze` bulur.

## Laravel'den Rails'e (ikisi yakın akrabadır)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` prefix'ini koru) |
| Controller + `Request $request` | controller action'ı + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / kaydedilen body ile `find_by!` + `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout'ları (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model'i, ilişkiler, scope'lar, cast'ler | ActiveRecord model'i, association'lar, scope'lar, `attribute`/serializer'lar |
| Migration'lar | Rails migration'ları, ama önce mevcut tabloları koru (ADR) |
| Form Request'ler / `$request->validate([...])` | model validasyonları ya da bir form object |
| Middleware | `before_action` / Rack middleware |
| Queue'lar / Job'lar | Active Job + Solid Queue |
| Mailable'lar | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze auth | Rails authentication generator'ı; bcrypt hash'leri aynen taşınır (`$2y$` -> `$2a$`) |

## Yapılar

- **Hatalar**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; uygulamanın kendi exception'ları
  isimlerini korur.
- **Diziler sıralı map'lerdir**: `0..n-1` anahtarlı bir PHP dizisi bir JSON listesidir; boşluklu
  olduğunda (`unset` ya da `array_filter` sonrasında) bir JSON objesine dönüşür. Kaydın liste
  gösterdiği yerlerde `array_values` semantiğini (`values`) kullan.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)`, `0`, `"0"`,
  `""`, `[]`, `null` için true döner.
- **String'ler**: `strlen` byte sayar (`bytesize`); `mb_strlen` karakter sayar (`length`).
  `.` ile birleştirme -> interpolation.

## Tuzaklar

- **Gevşek karşılaştırma** (`==`, strict olmadan `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7).
  Kaydedilen bir vakanın buna dayandığı yerlerde coercion'ı açıkça port et.
- **Yuvarlama**: `round(2.5) == 3` ve `round(-2.5) == -3` (yarım değer sıfırdan uzağa), Ruby'nin
  `round` metodu gibi. `intdiv` sıfıra doğru keser; `%` bölünenin işaretini alır (`remainder`); `/`
  tam bölünüyorsa int (`4 / 2 === 2`), aksi halde float döndürür.
- **Int taşması** sessizce float'a dönüşür.
- `json_encode` varsayılan olarak `/` karakterini `\/`, unicode'u `\uXXXX` olarak escape eder: body
  metni farklıdır ama parse edilmiş JSON aynıdır (replay parse edilmiş JSON'u karşılaştırır).
- `sort` ve `usort`, PHP 8 öncesinde stable değildir.
