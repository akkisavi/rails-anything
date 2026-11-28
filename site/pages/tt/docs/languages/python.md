---
title: "Python-нан Ruby-га"
description: "Python конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Python-нан Ruby-га

Recorder: Python адаптеры (функцияләр импортланып чакырыла; югары дәрәҗәдәге код эшли). `analyze` Flask, FastAPI һәм Django маршрутларын таба.

## Конструкцияләр

- **Хаталар**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; кушымтаның үз хата класслары -> шул ук исемле `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` параметрларының килешү кыйммәте `nil`. `x or default` бары тик `x` беркайчан `0`, `""`, `[]` яки `{}` булмаса гына бер үк эшли: Python аларны false дип саный, Ruby юк. `x.presence || default` яки ачык тикшерүләр кулланыгыз.
- **Дөреслек кыйммәте**: `if items:` -> `if items.any?` (яки `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (икесендә дә тотрыклы); `sum` -> `sum`.
- **Юллар**: `len`, кисү һәм индекслар Ruby `String#length`/`[]` кебек код нокталарын саный; `s[a:b]` -> `s[a...b]`; `s[-1]` бер үк эшли; f-string -> интерполяция; аргументсыз `str.split()` -> `split` (икесе дә буш урыннарны берләштерә), ләкин `split(" ")` аерыла: Python буш юлларны саклый, Ruby `split(" ")` awk стилендә; `split(/ /, -1)` кулланыгыз.
- **Dict** Ruby hash кебек кертү тәртибен саклый. JSON-га җиткәч юл ачкычлары (`"name"`) символга түгел, юл булып кала.
- **Класслар**: dataclass -> `Struct` / `Data.define` яки гади класслар; `@property` -> уку методлары; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> controller action; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (яки оригиналның хата body-сы); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Игътибар ителәсе үзенчәлекләр

- **Түгәрәкләү**: `round(2.5) == 2` (ярты кыйммәтләр җөпкә). Ruby `2.5.round == 3`. `round(half: :even)` кулланыгыз. `round(x, 2)` да икеле кыйммәттә яртыны җөпкә түгәрәкли: `round(2.675, 2) == 2.67`.
- **Бүлү**: `/` һәрвакыт float кайтара (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. `fdiv` яки `/ 2.0` кулланыгыз. `//` аска түгәрәкли: `-7 // 2 == -4`, Ruby `-7 / 2` кебек.
- **Modulo** ике телдә дә бүлүченең тамгасын ала (`-7 % 2 == 1`): бер үк.
- **Int һәм float**: `diff` `2` белән `2.0` аера; `x / 2` кайтарган функция җөп `x` өчен дә float кайтара.
- **Зур бөтен саннар** ике телдә дә ташмый: бер үк.
- **`str.isalpha`/`isdigit`** Unicode-ны исәпкә ала; Ruby `/[[:alpha:]]/` да шулай, `/[a-z]/` түгел.
- **Regex**: Python `\w`, `\d` Unicode хәрефләренә һәм цифрларына туры килә; Ruby-да ASCII гына. Оригинал ASCII булмаган текст күргәндә `\p{Word}` / `\p{Nd}` яки `[[:alnum:]_]` кулланыгыз. `re.match` башына гына беркетә (Ruby-да `\A`); `re.fullmatch` -> `\A...\z`.
- **Катнаш төрләрне сортлау** Python-да `TypeError`, Ruby-да `ArgumentError` чыгара.
- **Килешү буенча үзгәрүчән аргументлар** (`def f(x=[])`) чакырулар арасында халәтне бүлешә; хатаны язылган очрак күрсәткәндә генә күчерегез.
- **Сәгать һәм очраклылык**: аларны беркетегез (вакытны бирегез) яки кулланучыдан алыштыргычлар турында сорагыз.
