---
title: "Swift-dən Ruby-yə"
description: "Swift konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Swift-dən Ruby-yə

Recorder: çoxdilli Swift adapteri (swiftc + yaradılmış driver). Sərbəst funksiyalar və statik metodlar qeydə alına bilər. Vapor marşrutları tətbiqin qeyd/təkrar icrası ilə yoxlanılır.

## Konstruksiyalar

- **`throws`**: `throw ValidationError.empty` -> hər xəta enum-u üçün uyğun Ruby sinfi ilə `raise ValidationError, "empty"`, yaxud sadə yanlış giriş üçün `ArgumentError`.
- **Optional-lar**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; məcburi açma `!` -> yalnız qeydə alınmış halda görünəndə xəta atın.
- **Struct/enum-lar**: dəyər tipləri -> `Data.define`; əlaqəli dəyərləri olan enum-lar -> hər hal üçün `Data.define` + `case ... in`; `Codable` açarları JSON adlarını müəyyən edir (`CodingKeys`).
- **Kolleksiyalar**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> marşrut + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> qeydə alınmış gövdə ilə `head :not_found`.

## Diqqət ediləcək məqamlar

- **Tam ədədin daşması xəta verir** (proqram dayanır); `&+` isə dövr edir. `/` sıfıra doğru kəsir (Ruby aşağı yuvarlaqlaşdırır); `%` bölünənin işarəsini alır (`remainder`).
- **Yuvarlaqlaşdırma**: `rounded()` yarımları sıfırdan uzağa yuvarlaqlaşdırır (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Sətirlər**: `count` qrafem qruplarını sayır (dəri tonlu emoji 1-dir); Ruby `length` kod nöqtələrini sayır: `s.grapheme_clusters.length` istifadə edin. İndeksləmə tam ədədlə deyil, `String.Index` ilə aparılır.
- **Dictionary** sırası təsadüfidir: nəticə ondan gəldikdə sıralayın.
