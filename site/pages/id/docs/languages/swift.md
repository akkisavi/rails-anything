---
title: "Swift ke Ruby"
description: "Pemetaan konstruksi Swift ke Ruby dan Rails serta jebakan yang menyebabkan kasus rekaman berbeda."
---

# Swift ke Ruby

Perekam: adapter Swift poliglot (swiftc + driver yang dihasilkan). Fungsi bebas dan metode statis
dapat direkam. Rute Vapor diperiksa melalui perekaman dan replay aplikasi.

## Konstruksi

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` dengan kelas
  Ruby untuk setiap enum kesalahan, atau `ArgumentError` untuk input tidak valid biasa.
- **Opsional**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; force unwrap `!` -> lempar kesalahan hanya jika kasus rekaman menunjukkannya.
- **Struct/enum**: tipe nilai -> `Data.define`; enum dengan nilai terkait -> `Data.define`
  per kasus + `case ... in`; kunci `Codable` menentukan nama JSON (`CodingKeys`).
- **Koleksi**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> rute + action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` dengan body yang direkam.

## Jebakan

- **Overflow integer menyebabkan trap** (crash), bukan wrap; `&+` melakukan wrap. `/` memotong menuju nol
  (Ruby membulatkan ke bawah); `%` mengambil tanda bilangan yang dibagi (`remainder`).
- **Pembulatan**: `rounded()` membulatkan setengah menjauhi nol (`round` Ruby); `.toNearestOrEven` ->
  `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **String**: `count` menghitung kluster grafem (emoji dengan warna kulit bernilai 1); `length` Ruby
  menghitung code point: gunakan `s.grapheme_clusters.length`. Indeks menggunakan `String.Index`, bukan integer.
- Urutan **Dictionary** acak: urutkan ketika output berasal darinya.
