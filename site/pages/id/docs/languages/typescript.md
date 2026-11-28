---
title: "TypeScript dan JavaScript ke Ruby"
description: "Bagaimana konstruksi TypeScript dan JavaScript dipetakan ke Ruby dan Rails, serta jebakan yang membuat case terekam berbeda."
---

# TypeScript dan JavaScript ke Ruby

Recorder: adapter Node (module di-import; TypeScript di-transpile terlebih dahulu). Framework:
route Express, Fastify, Koa, dan NestJS ditemukan oleh `analyze`; halaman React/Vue/Angular/Svelte/Next.js
menjadi view ERB (baca frontend.md).

## Konstruksi

- **Error**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (atau ArgumentError); `class X extends Error` buatan sendiri ->
  `class X < StandardError`. Promise yang di-reject sama dengan raise.
- **null / undefined** -> `nil`. Key object yang berisi `undefined` hilang dari `JSON.stringify`;
  nilai `nil` tetap menjadi `null` di `render json:` Rails. Gunakan `compact` jika aplikasi asli
  mengandalkan hilangnya key yang undefined.
- **Angka**: hanya ada satu tipe `number`. Hasil bulat muncul sebagai int di rekaman; hasil pecahan
  sebagai float. `Number.isInteger(5.0)` bernilai true. Kembalikan `Integer` jika rekaman
  menunjukkan int.
- **Truthiness**: `0`, `""`, `NaN`, `null`, `undefined` bernilai false di JS; di Ruby hanya `nil`/`false`.
  `x || default` -> `x.presence || default` untuk string, pemeriksaan nol secara eksplisit untuk
  angka. `??` -> `x.nil? ? default : x`.
- **Array**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` tanpa comparator mengurutkan **sebagai string** (`[10, 9, 1].sort() == [1, 10, 9]`):
  port sebagai `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Object** mempertahankan urutan penyisipan, kecuali key yang berupa bilangan bulat, yang
  diletakkan JS di depan dengan urutan naik. Spread `{...a, ...b}` -> `a.merge(b)`. Optional
  chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **String**: `length` dan indeks menghitung code unit UTF-16: satu emoji bernilai 2. Ruby
  menghitung code point. Jika emoji atau karakter astral memengaruhi panjang, slice, atau indeks,
  case yang terekam akan memperlihatkannya; gunakan `s.encode("UTF-16LE").bytesize / 2` agar
  panjangnya setara. `substring` menukar argumen yang terbalik; `slice` menerima angka negatif.
  `toUpperCase` tidak bergantung locale, sama seperti `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 di keduanya);
  middleware -> `before_action` / middleware Rack; `express.static` -> `public/`.
- **Async**: rantai `await` menjadi pemanggilan berurutan biasa; `Promise.all` untuk I/O ->
  berurutan, atau thread hanya jika ADR menyatakan latensi itu penting.
- **Mongoose / Prisma / Sequelize / TypeORM** -> model ActiveRecord; dokumen Mongo memerlukan
  keputusan schema (ADR) atau gem mongoid.

## Jebakan

- **Pembulatan**: `Math.round(-2.5) == -2` (setengah ke arah +tak hingga); di Ruby `-2.5.round == -3`.
  Gunakan `(x + 0.5).floor`. `toFixed(2)` membulatkan nilai binernya: `(1.005).toFixed(2) == "1.00"`;
  di Ruby `format("%.2f", 1.005) == "1.00"` juga, tetapi `1.005.round(2) == 1.01`: gunakan `format`.
- **Pembagian bilangan bulat**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` membulatkan ke bawah,
  `Math.trunc` memotong (hasilnya berbeda untuk bilangan negatif). `%` mengikuti tanda yang dibagi
  (`-7 % 2 == -1`); Ruby mengikuti tanda pembagi (`1`): gunakan `remainder`.
- **Regex**: tanpa flag `u`, `\w` hanya ASCII (sama seperti Ruby). `/g` dengan `.test()` menyimpan
  state `lastIndex` di antara pemanggilan: port bug ini hanya jika terekam.
- **Tanggal**: bulan di `new Date(y, m, d)` dimulai dari 0; `Date.parse` pada string berisi tanggal
  saja dianggap UTC.
- **parseInt("12px") == 12**; di Ruby `Integer("12px")` melakukan raise: gunakan `"12px".to_i`
  (tetapi `to_i` mengembalikan 0 di saat `parseInt` mengembalikan `NaN`).
- **Koersi `==`** (`"1" == 1`): port koersinya secara eksplisit jika ada case terekam yang
  bergantung padanya.
