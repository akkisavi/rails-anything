---
title: "Swift-den Ruby-a"
description: "Swift konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Swift-den Ruby-a

Recorder: köp dilli Swift adapteri (swiftc + döredilen driver). Erkin funksiýalary we static metodlary ýazga alyp bolýar. Vapor route'lary programmany ýazga almak/gaýtadan işletmek arkaly barlanýar.

## Konstruksiýalar

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"`, her ýalňyşlyk enum-y üçin degişli Ruby klasy ýa-da adaty nädogry giriş üçin `ArgumentError` bilen.
- **Optional'lar**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; mejbury unwrap `!` -> diňe ýazylan ýagdaý görkezende ýalňyşlyk çykaryň.
- **Struct/enum'lar**: baha görnüşleri -> `Data.define`; bagly bahaly enum'lar -> her ýagdaý üçin `Data.define` + `case ... in`; `Codable` açarlary JSON atlaryny kesgitleýär (`CodingKeys`).
- **Kolleksiýalar**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> route + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> ýazylan body bilen `head :not_found`.

## Näziklikler

- **Bütin san daşmagy ýalňyşlyk döredýär** (programma çökýär), aýlanmaýar; `&+` aýlanýar. `/` nola tarap tegeleýär (Ruby aşak); `%` bölünijiniň alamatyny alýar (`remainder`).
- **Tegelemek**: `rounded()` ýarymy noldan daşlaşdyryp tegeleýär (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Setirler**: `count` grafema toparlaryny sanaýar (deri reňkli emoji 1); Ruby `length` kod nokatlaryny sanaýar: `s.grapheme_clusters.length` ulanyň. Indekslemek bütin san däl-de `String.Index` ulanýar.
- **Dictionary** tertibi tötänleýin: çykyş ondan gelende tertipläň.
