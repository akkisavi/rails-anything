---
title: "Swift-тен Ruby-ге"
description: "Swift конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Swift-тен Ruby-ге

Recorder: көптілді Swift адаптері (swiftc + жасалған driver). Еркін функциялар мен статикалық әдістерді жазуға болады. Vapor маршруттары қолданбаны жазу/қайта ойнату арқылы тексеріледі.

## Конструкциялар

- **`throws`**: `throw ValidationError.empty` -> әр қате enum-ына сәйкес Ruby класы бар `raise ValidationError, "empty"` немесе қарапайым қате кіріс үшін `ArgumentError`.
- **Optional мәндер**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; мәжбүрлі ашу `!` -> жазылған жағдай көрсеткен жерде ғана қате тастаңыз.
- **Struct/enum**: мән түрлері -> `Data.define`; байланысқан мәндері бар enum -> әр жағдайға `Data.define` + `case ... in`; `Codable` кілттері JSON атауларын анықтайды (`CodingKeys`).
- **Жинақтар**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> маршрут + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> жазылған body-мен `head :not_found`.

## Назар аударатын тұстар

- **Бүтін санның толып кетуі** айналып өтудің орнына бағдарламаны тоқтатады; `&+` айналып өтеді. `/` нөлге қарай қысқартады (Ruby төмен дөңгелектейді); `%` бөлінгіштің таңбасын алады (`remainder`).
- **Дөңгелектеу**: `rounded()` жарты мәндерді нөлден алысқа дөңгелектейді (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Жолдар**: `count` графема топтарын санайды (тері реңкі бар emoji — 1); Ruby `length` код нүктелерін санайды: `s.grapheme_clusters.length` қолданыңыз. Индекстеу бүтін сандармен емес, `String.Index` арқылы жүреді.
- **Dictionary** реті кездейсоқ: шығыс одан алынғанда сұрыптаңыз.
