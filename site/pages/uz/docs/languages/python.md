---
title: "Python'dan Ruby'ga"
description: "Python konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# Python'dan Ruby'ga

Recorder: Python adapteri (funksiyalar import qilinib chaqiriladi; yuqori darajadagi kod ishlaydi). `analyze` Flask, FastAPI va Django route'larini topadi.

## Konstruksiyalar

- **Xatolar**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; ilovaning o'z istisno klasslari -> ayni nomli `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` parametrlarining standarti `nil`. `x or default` faqat `x` hech qachon `0`, `""`, `[]` yoki `{}` bo'lmaganda bir xil ishlaydi: Python ularni false deb biladi, Ruby esa yo'q. `x.presence || default` yoki aniq tekshiruvlardan foydalaning.
- **Rostlik**: `if items:` -> `if items.any?` (yoki `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension'lar** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (ikkalasida barqaror); `sum` -> `sum`.
- **Satrlar**: `len`, slicing va indekslar Ruby `String#length`/`[]` kabi kod nuqtalarini sanaydi; `s[a:b]` -> `s[a...b]`; `s[-1]` bir xil ishlaydi; f-string -> interpolatsiya; argumentsiz `str.split()` -> `split` (ikkalasi bo'sh joylarni birlashtiradi), ammo `split(" ")` farq qiladi: Python bo'sh satrlarni saqlaydi, Ruby `split(" ")` awk uslubida; `split(/ /, -1)` ishlating.
- **Dict'lar** Ruby hash'lari kabi kiritish tartibini saqlaydi. JSON'ga yetganda satr kalitlari (`"name"`) symbol emas, satr bo'lib qoladi.
- **Klasslar**: dataclass'lar -> `Struct` / `Data.define` yoki oddiy klasslar; `@property` -> o'qish metodlari; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view'lar -> controller action'lar; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (yoki asl xato body'si); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Nozik jihatlar

- **Yaxlitlash**: `round(2.5) == 2` (yarim juftga). Ruby `2.5.round == 3`. `round(half: :even)` ishlating. `round(x, 2)` ham ikkilik qiymatdagi yarimni juftga yaxlitlaydi: `round(2.675, 2) == 2.67`.
- **Bo'lish**: `/` doim float qaytaradi (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. `fdiv` yoki `/ 2.0` ishlating. `//` pastga yaxlitlaydi: `-7 // 2 == -4`, Ruby `-7 / 2` kabi.
- **Modulo** ikkala tilda bo'luvchi ishorasini oladi (`-7 % 2 == 1`): bir xil.
- **Int va float**: `diff` `2` va `2.0`ni farqlaydi; `x / 2` qaytaradigan funksiya `x` juft bo'lsa ham float qaytaradi.
- **Katta int'lar** ikkala tilda ham toshmaydi: bir xil.
- **`str.isalpha`/`isdigit`** Unicode'ni biladi; Ruby `/[[:alpha:]]/` ham shunday, `/[a-z]/` esa yo'q.
- **Regex**: Python `\w`, `\d` Unicode harflari va raqamlariga mos keladi; Ruby'da faqat ASCII. Asl kod ASCII bo'lmagan matnni ko'rsa `\p{Word}` / `\p{Nd}` yoki `[[:alnum:]_]` ishlating. `re.match` faqat boshini chegaralaydi (Ruby'da `\A`); `re.fullmatch` -> `\A...\z`.
- **Aralash turlarni saralash** Python'da `TypeError`, Ruby'da `ArgumentError` chiqaradi.
- **O'zgaruvchan standart argumentlar** (`def f(x=[])`) chaqiruvlar orasida holatni ulashadi; faqat yozilgan holat ko'rsatsa xatoni ko'chiring.
- **Soat va tasodifiylik**: ularni mahkamlang (vaqtni argument sifatida uzating) yoki foydalanuvchidan wildcard haqida so'rang.
