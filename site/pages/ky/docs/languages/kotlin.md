---
title: "Kotlinден Rubyге"
description: "Kotlin конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Kotlinден Rubyге

Жазгыч: көп тилдүү Kotlin адаптери (kotlinc жана Java драйвери). Жогорку деңгээлдеги функцияларды жазууга болот. Ktor жана Spring (Kotlin) маршруттарын `analyze` табат; Spring үчүн java.md окуңуз.

## Конструкциялар

- **Null коопсуздугу**: `String?` -> `nil` болушу мүмкүн; `?.` -> `&.`; `?:` -> `||` (false маани болбогондо)
  же `.nil? ? d : x`; `!!` -> жазылган учурда көрүнгөн жерде гана `NoMethodError` сыяктуу ката чыгарыңыз.
- **Каталар**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Маалымат класстары** -> `Data.define` (маанилер боюнча барабардык, `copy` ордуна `with`).
- **Sealed класстар / `when`** -> `case ... in` үлгү салыштыруу же класс боюнча `case`.
- **Коллекциялар**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` өзгөрбөйт: өзгөртүү ката болсо `freeze` колдонуңуз.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> маршрут + `render json:`.

## Тузактар

- Javaдагы эле сандык тузактар: `Int` ашып кетсе оролот, `/` нөлдү көздөй кесет, `%` бөлүнүүчүнүн белгисин алат
  (`remainder`), `roundToInt()` жарымды оң чексиздикти көздөй тегеректейт (`2.5 -> 3`,
  `-2.5 -> -2`).
- `String.length` UTF-16 бирдиктерин санайт; Ruby `nil` кайтарган жерде `substring` `StringIndexOutOfBoundsException`
  (-> `IndexError`) чыгарат.
- Саптагы `toInt()` `NumberFormatException` чыгарат (-> `ArgumentError`, `Integer(s)` сыяктуу);
  `toIntOrNull()` -> `Integer(s, exception: false)`.
