---
title: "Python'дон Rubyге"
description: "Python конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Python'дон Rubyге

Жазгыч: Python адаптери (функциялар импорттолуп чакырылат; жогорку деңгээлдеги код иштейт).
Фреймворктор: Flask, FastAPI жана Django маршруттарын `analyze` табат.

## Конструкциялар

- **Каталар**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; тиркеменин өзүнүн ката класстары ->
  ошол эле ат менен `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` параметрлеринин демейки мааниси `nil`. `x or default` бирдей иштеши үчүн
  `x` эч качан `0`, `""`, `[]` же `{}` болбошу керек: Python буларды false деп эсептейт, Ruby жок. `x.presence || default` же ачык текшерүүлөрдү колдонуңуз.
- **Чындык мааниси**: `if items:` -> `if items.any?` (же `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension'дор** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (экөөндө тең
  туруктуу); `sum` -> `sum`.
- **Саптар**: `len`, кесим жана индекстер Ruby `String#length`/`[]` сыяктуу код чекиттерин санайт; `s[a:b]`
  -> `s[a...b]`; `s[-1]` бирдей иштейт; f-string -> интерполяция; аргументсиз `str.split()`
  -> `split` (экөө тең боштуктарды бириктирет), бирок `split(" ")` айырмаланат: Python бош саптарды сактайт, Ruby'нин
  `split(" ")` awk стилинде; `split(/ /, -1)` колдонуңуз.
- **Dict'тер** Ruby hash'тери сыяктуу киргизүү иретин сактайт. JSON'го келгенде сап ачкычтары symbol эмес,
  сап (`"name"`) бойдон калат.
- **Класстар**: dataclass -> `Struct` / `Data.define` же жөнөкөй класстар; `@property` -> окуучу
  методдор; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> controller action; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (же түп нусканын ката body'си); Django ORM ->
  ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Тузактар

- **Тегеректөө**: `round(2.5) == 2` (жарымы жуп санга). Ruby `2.5.round == 3`. `round(half: :even)` колдонуңуз.
  `round(x, 2)` да бинардык мааниде жарымды жупка тегеректейт: `round(2.675, 2) == 2.67`.
- **Бөлүү**: `/` дайыма float кайтарат (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`.
  `fdiv` же `/ 2.0` колдонуңуз. `//` төмөнгө тегеректейт: `-7 // 2 == -4`, Ruby `-7 / 2` сыяктуу.
- **Калдык** эки тилде тең бөлүүчүнүн белгисин алат (`-7 % 2 == 1`): бирдей.
- **Integer жана float**: `diff` `2` менен `2.0` айырмалайт; `x / 2` кайтарган функция жуп `x` үчүн да float кайтарат.
- **Чоң бүтүн сандар** эки тилде тең ашып кетпейт: бирдей.
- **`str.isalpha`/`isdigit`** Unicode билет; Ruby'нин `/[[:alpha:]]/` дагы билет, `/[a-z]/` билбейт.
- **Regex**: Python `\w`, `\d` Unicode тамгаларга жана сандарга дал келет; Ruby'ники ASCII гана. Түп нуска ASCII эмес текстти көргөндө
  `\p{Word}` / `\p{Nd}` же `[[:alnum:]_]` колдонуңуз. `re.match` башына гана бекитет
  (Ruby'де `\A`); `re.fullmatch` -> `\A...\z`.
- **Аралаш типтерди иреттөө** Python'до `TypeError`; Ruby'де `ArgumentError` чыгарат.
- **Демейки өзгөрмө аргументтер** (`def f(x=[])`) чакыруулардын ортосунда абалды бөлүшөт; бул катаны жазылган учур көрсөткөндө гана көчүрүңүз.
- **Саат жана кокустук**: аларды бекитиңиз (убакытты бериңиз) же колдонуучудан wildcard жөнүндө сураңыз.
