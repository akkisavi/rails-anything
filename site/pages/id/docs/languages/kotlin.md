---
title: "Kotlin ke Ruby"
description: "Pemetaan konstruksi Kotlin ke Ruby dan Rails, serta hal-hal yang dapat membuat kasus rekaman berbeda."
---

# Kotlin ke Ruby

Perekam: adaptor Kotlin poliglot (kotlinc + driver Java). Fungsi tingkat atas dapat direkam.
Rute Ktor dan Spring (Kotlin) ditemukan oleh `analyze`; baca java.md untuk Spring.

## Konstruksi

- **Keamanan null**: `String?` -> dapat berupa `nil`; `?.` -> `&.`; `?:` -> `||` (jika false bukan nilai)
  atau `.nil? ? d : x`; `!!` -> keluarkan kesalahan seperti `NoMethodError` hanya jika kasus rekaman menunjukkannya.
- **Kesalahan**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Kelas data** -> `Data.define` (kesetaraan nilai, `with` untuk `copy`).
- **Kelas sealed / `when`** -> pencocokan pola `case ... in` atau `case` pada kelas.
- **Koleksi**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` tidak dapat diubah: gunakan `freeze` jika mutasi akan menjadi bug.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> rute + `render json:`.

## Hal yang perlu diwaspadai

- Masalah numerik sama seperti Java: luapan `Int` berputar, `/` membulatkan ke nol, `%` mengambil
  tanda bilangan yang dibagi (`remainder`), `roundToInt()` membulatkan nilai tengah ke +infinity (`2.5 -> 3`,
  `-2.5 -> -2`).
- `String.length` menghitung unit UTF-16; `substring` mengeluarkan `StringIndexOutOfBoundsException`
  (-> `IndexError`) ketika Ruby mengembalikan `nil`.
- `toInt()` pada string mengeluarkan `NumberFormatException` (-> `ArgumentError`, seperti `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.
