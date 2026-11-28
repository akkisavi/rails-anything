---
title: "Kotlin-нен Ruby-ге"
description: "Kotlin конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Kotlin-нен Ruby-ге

Recorder: көптілді Kotlin адаптері (kotlinc + Java driver). Жоғарғы деңгейдегі функцияларды жазуға болады. `analyze` Ktor және Spring (Kotlin) маршруттарын табады; Spring үшін java.md оқыңыз.

## Конструкциялар

- **Null қауіпсіздігі**: `String?` -> `nil` болуы мүмкін; `?.` -> `&.`; `?:` -> `||` (false мән болмағанда) немесе `.nil? ? d : x`; `!!` -> тек жазылған жағдай көрсеткен жерде `NoMethodError` тәрізді қате тастаңыз.
- **Қателер**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data кластары** -> `Data.define` (мән бойынша теңдік, `copy` үшін `with`).
- **Sealed кластар / `when`** -> `case ... in` үлгі сәйкестігі немесе класс бойынша `case`.
- **Жинақтар**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` өзгермейді: өзгерту қате болатын болса, `freeze` қолданыңыз.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> маршрут + `render json:`.

## Назар аударатын тұстар

- Java-дағы сандық айырмашылықтар: `Int` толып кетсе айналып өтеді, `/` нөлге қарай қысқартады, `%` бөлінгіштің таңбасын алады (`remainder`), `roundToInt()` жарты мәндерді +шексіздікке қарай дөңгелектейді (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 бірліктерін санайды; `substring` Ruby `nil` қайтаратын жерде `StringIndexOutOfBoundsException` (-> `IndexError`) тастайды.
- Жолдағы `toInt()` `NumberFormatException` (-> `ArgumentError`, `Integer(s)` сияқты) тастайды; `toIntOrNull()` -> `Integer(s, exception: false)`.
