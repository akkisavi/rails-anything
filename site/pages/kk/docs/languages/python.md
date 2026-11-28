---
title: "Python-нан Ruby-ге"
description: "Python конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Python-нан Ruby-ге

Recorder: Python адаптері (функциялар импортталып шақырылады; жоғарғы деңгейдегі код орындалады). `analyze` Flask, FastAPI және Django маршруттарын табады.

## Конструкциялар

- **Қателер**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; қолданбаның өз қате кластары -> сол атауы бар `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` параметрлерінің әдепкі мәні `nil`. `x or default` тек `x` ешқашан `0`, `""`, `[]` немесе `{}` болмағанда бірдей жұмыс істейді: Python оларды false санайды, Ruby санамайды. `x.presence || default` немесе анық тексерулер қолданыңыз.
- **Ақиқаттық**: `if items:` -> `if items.any?` (немесе `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (екеуінде де тұрақты); `sum` -> `sum`.
- **Жолдар**: `len`, кесінділер және индекстер Ruby `String#length`/`[]` сияқты код нүктелерін санайды; `s[a:b]` -> `s[a...b]`; `s[-1]` бірдей жұмыс істейді; f-string -> интерполяция; аргументсіз `str.split()` -> `split` (екеуі де бос орындарды біріктіреді), бірақ `split(" ")` әртүрлі: Python бос жолдарды сақтайды, Ruby `split(" ")` awk стилінде; `split(/ /, -1)` қолданыңыз.
- **Dict** Ruby hash сияқты енгізу ретін сақтайды. JSON-ға жеткенде жол кілттері (`"name"`) символ емес, жол күйінде қалады.
- **Кластар**: dataclass -> `Struct` / `Data.define` немесе қарапайым кластар; `@property` -> оқу әдістері; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> controller action; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (немесе түпнұсқаның қате body-і); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Назар аударатын тұстар

- **Дөңгелектеу**: `round(2.5) == 2` (жарты мәндер жұпқа). Ruby `2.5.round == 3`. `round(half: :even)` қолданыңыз. `round(x, 2)` да екілік мәндегі жартыны жұпқа дөңгелектейді: `round(2.675, 2) == 2.67`.
- **Бөлу**: `/` әрқашан float қайтарады (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. `fdiv` немесе `/ 2.0` қолданыңыз. `//` төмен дөңгелектейді: `-7 // 2 == -4`, Ruby `-7 / 2` сияқты.
- **Modulo** екі тілде де бөлгіштің таңбасын алады (`-7 % 2 == 1`): бірдей.
- **Int және float**: `diff` `2` мен `2.0` мәндерін ажыратады; `x / 2` қайтаратын функция жұп `x` үшін де float қайтарады.
- **Үлкен бүтін сандар** екі тілде де толып кетпейді: бірдей.
- **`str.isalpha`/`isdigit`** Unicode-ты ескереді; Ruby `/[[:alpha:]]/` да солай, `/[a-z]/` емес.
- **Regex**: Python `\w`, `\d` Unicode әріптері мен цифрларына сәйкес келеді; Ruby-де тек ASCII. Түпнұсқа ASCII емес мәтін көргенде `\p{Word}` / `\p{Nd}` немесе `[[:alnum:]_]` қолданыңыз. `re.match` тек басына бекітеді (Ruby-де `\A`); `re.fullmatch` -> `\A...\z`.
- **Аралас түрлерді сұрыптау** Python-да `TypeError`, Ruby-де `ArgumentError` тастайды.
- **Әдепкі өзгермелі аргументтер** (`def f(x=[])`) шақырулар арасында күйді бөліседі; бұл қатені тек жазылған жағдай көрсетсе көшіріңіз.
- **Сағат пен кездейсоқтық**: оларды бекітіңіз (уақытты беріңіз) немесе пайдаланушыдан алмастырғыштар туралы сұраңыз.
