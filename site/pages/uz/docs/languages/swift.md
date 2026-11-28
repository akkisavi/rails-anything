---
title: "Swift'dan Ruby'ga"
description: "Swift konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlarda farq keltiradigan nozik jihatlar."
---

# Swift'dan Ruby'ga

Recorder: ko'p tilli Swift adapteri (swiftc + yaratilgan driver). Erkin funksiyalar va static metodlarni yozib olish mumkin. Vapor route'lari ilovani yozib olish/qayta ijro orqali tekshiriladi.

## Konstruksiyalar

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"`, har bir xato enum'i uchun mos Ruby klassi yoki oddiy noto'g'ri kirish uchun `ArgumentError` bilan.
- **Optional'lar**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; majburiy unwrap `!` -> faqat yozilgan holat ko'rsatgan joyda xato chiqaring.
- **Struct/enum**: qiymat turlari -> `Data.define`; bog'liq qiymatli enum'lar -> har bir holat uchun `Data.define` + `case ... in`; `Codable` kalitlari JSON nomlarini belgilaydi (`CodingKeys`).
- **To'plamlar**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> route + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> yozilgan body bilan `head :not_found`.

## Nozik jihatlar

- **Butun son toshishi xato beradi** (dastur to'xtaydi), o'ralmaydi; `&+` o'raydi. `/` nol tomon yaxlitlaydi (Ruby pastga yaxlitlaydi); `%` bo'linuvchining ishorasini oladi (`remainder`).
- **Yaxlitlash**: `rounded()` yarim qiymatni noldan uzoqqa yaxlitlaydi (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Satrlar**: `count` grafema klasterlarini sanaydi (teri rangli emoji 1 ta); Ruby `length` kod nuqtalarini sanaydi: `s.grapheme_clusters.length` ishlating. Indekslashda butun sonlar emas, `String.Index` ishlatiladi.
- **Dictionary** tartibi tasodifiy: natija undan kelganda saralang.
