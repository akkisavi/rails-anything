---
title: "Swift'ten Ruby'ye"
description: "Swift yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Swift'ten Ruby'ye

Recorder: polyglot Swift adapter'ı (swiftc + üretilen bir driver). Serbest fonksiyonlar ve static
metotlar kaydedilebilir. Vapor route'ları app record/replay ile kontrol edilir.

## Yapılar

- **`throws`**: `throw ValidationError.empty` -> her hata enum'u için eşleşen bir Ruby class'ıyla
  `raise ValidationError, "empty"`, ya da sıradan geçersiz girdi için `ArgumentError`.
- **Optional'lar**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; force unwrap `!` -> yalnızca kaydedilen bir vaka gösteriyorsa raise.
- **Struct'lar/enum'lar**: value type'lar -> `Data.define`; associated value'lu enum'lar -> her
  case için `Data.define` + `case ... in`; JSON isimlerini `Codable` anahtarları (`CodingKeys`)
  belirler.
- **Koleksiyonlar**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> route + action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> kaydedilen body ile `head :not_found`.

## Tuzaklar

- **Tam sayı taşması** başa sarmak yerine trap'e düşer (çöker); `&+` başa sarar. `/` sıfıra doğru
  keser (Ruby aşağı yuvarlar); `%` bölünenin işaretini alır (`remainder`).
- **Yuvarlama**: `rounded()` yarım değeri sıfırdan uzağa yuvarlar (Ruby `round`);
  `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **String'ler**: `count` grapheme cluster sayar (ten rengi içeren bir emoji 1'dir); Ruby'de
  `length` code point sayar: `s.grapheme_clusters.length` kullan. İndeksleme int değil,
  `String.Index` kullanır.
- **Dictionary** sırası rastgeledir: çıktı bir Dictionary'den geliyorsa sırala.
