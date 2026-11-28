---
title: "PHP dan Laravel ke Ruby"
description: "Pemetaan konstruksi PHP dan Laravel ke Ruby dan Rails serta jebakan yang menyebabkan kasus rekaman berbeda."
---

# PHP dan Laravel ke Ruby

Perekam: adapter PHP poliglot (fungsi dan metode statis dipanggil melalui driver yang
dihasilkan). Rute Laravel (`Route::get`) ditemukan oleh `analyze`.

## Laravel ke Rails (keduanya mirip)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (pertahankan awalan `/api`) |
| Controller + `Request $request` | action controller + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` dengan body rekaman |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layout ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Model, relasi, scope, cast Eloquent | model ActiveRecord, asosiasi, scope, `attribute`/serializer |
| Migrasi | migrasi Rails, tetapi pertahankan tabel yang ada terlebih dahulu (ADR) |
| Form Request / `$request->validate([...])` | validasi model atau objek form |
| Middleware | `before_action` / middleware Rack |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`, kredensial, `ENV` |
| Autentikasi Sanctum / Breeze | generator autentikasi Rails; hash bcrypt dapat dipakai (`$2y$` -> `$2a$`) |

## Konstruksi

- **Kesalahan**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; pengecualian khusus aplikasi mempertahankan
  namanya.
- **Array adalah map terurut**: array PHP dengan kunci `0..n-1` adalah daftar JSON; dengan celah
  (setelah `unset` atau `array_filter`) menjadi objek JSON. Gunakan semantik `array_values`
  (`values`) jika rekaman menunjukkan daftar.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` bernilai true untuk
  `0`, `"0"`, `""`, `[]`, `null`.
- **String**: `strlen` menghitung byte (`bytesize`); `mb_strlen` menghitung karakter (`length`).
  Penggabungan `.` -> interpolasi.

## Jebakan

- **Perbandingan longgar** (`==`, `in_array` tanpa strict): `"1" == 1`, `"abc" == 0` (PHP 7). Pindahkan
  konversi secara eksplisit jika kasus rekaman bergantung padanya.
- **Pembulatan**: `round(2.5) == 3` dan `round(-2.5) == -3` (setengah menjauhi nol) seperti `round` Ruby.
  `intdiv` memotong menuju nol; `%` mengambil tanda bilangan yang dibagi (`remainder`); `/` mengembalikan integer jika
  tepat (`4 / 2 === 2`) dan float jika tidak.
- **Overflow integer** berubah menjadi float tanpa peringatan.
- `json_encode` secara default melakukan escape `/` menjadi `\/` dan unicode menjadi `\uXXXX`: teks body berbeda tetapi
  JSON yang diurai sama (replay membandingkan JSON yang diurai).
- `sort`, `usort` tidak stabil sebelum PHP 8.
