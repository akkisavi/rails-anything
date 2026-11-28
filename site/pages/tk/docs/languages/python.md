---
title: "Python-dan Ruby-a"
description: "Python konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Python-dan Ruby-a

Recorder: Python adapteri (funksiýalar import edilip çagyrylýar; ýokary derejeli kod işleýär). `analyze` Flask, FastAPI we Django route'laryny tapýar.

## Konstruksiýalar

- **Ýalňyşlyklar**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; programmanyň öz istisna klaslary -> şol at bilen `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` parametrleriniň adaty bahasy `nil`. `x or default` diňe `x` hiç haçan `0`, `""`, `[]` ýa-da `{}` bolmasa birmeňzeş işleýär: Python bulary false hasaplaýar, Ruby däl. `x.presence || default` ýa-da açyk barlaglar ulanyň.
- **Dogry/ýalan bahasy**: `if items:` -> `if items.any?` (ýa-da `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension'lar** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (ikisinde hem durnukly); `sum` -> `sum`.
- **Setirler**: `len`, slicing we indeksler Ruby `String#length`/`[]` ýaly kod nokatlaryny sanaýar; `s[a:b]` -> `s[a...b]`; `s[-1]` birmeňzeş işleýär; f-string -> interpolasiýa; argumentsiz `str.split()` -> `split` (ikisi hem boşluklary birleşdirýär), ýöne `split(" ")` tapawutlanýar: Python boş setirleri saklaýar, Ruby `split(" ")` awk görnüşli; `split(/ /, -1)` ulanyň.
- **Dict'ler** Ruby hash'lary ýaly giriziliş tertibini saklaýar. JSON-a ýetende setir açarlary (`"name"`) symbol däl-de setir bolup galýar.
- **Klaslar**: dataclass'lar -> `Struct` / `Data.define` ýa-da adaty klaslar; `@property` -> okaýjy metodlar; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view'lar -> controller action'lary; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (ýa-da asyl ýalňyşlyk body-si); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Näziklikler

- **Tegelemek**: `round(2.5) == 2` (ýarym jübüte). Ruby `2.5.round == 3`. `round(half: :even)` ulanyň. `round(x, 2)` hem ikilik bahadaky ýarymy jübüte tegeleýär: `round(2.675, 2) == 2.67`.
- **Bölmek**: `/` hemişe float gaýtarýar (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. `fdiv` ýa-da `/ 2.0` ulanyň. `//` aşak tegeleýär: `-7 // 2 == -4`, Ruby `-7 / 2` ýaly.
- **Modulo** iki dilde hem bölüjiniň alamatyny alýar (`-7 % 2 == 1`): birmeňzeş.
- **Int we float**: `diff` `2` we `2.0`-y tapawutlandyrýar; `x / 2` gaýtarýan funksiýa `x` jübüt bolsa-da float gaýtarýar.
- **Uly int'ler** iki dilde hem daşmaýar: birmeňzeş.
- **`str.isalpha`/`isdigit`** Unicode-ny bilýär; Ruby `/[[:alpha:]]/` hem şeýle, `/[a-z]/` däl.
- **Regex**: Python `\w`, `\d` Unicode harplaryna we sanlaryna gabat gelýär; Ruby diňe ASCII. Asyl kod ASCII däl teksti görse `\p{Word}` / `\p{Nd}` ýa-da `[[:alnum:]_]` ulanyň. `re.match` diňe başyny çäklendirýär (Ruby-da `\A`); `re.fullmatch` -> `\A...\z`.
- **Garyşyk görnüşleri tertiplemek** Python-da `TypeError`, Ruby-da `ArgumentError` çykarýar.
- **Üýtgäp bilýän adaty argumentler** (`def f(x=[])`) çagyrmalaryň arasynda ýagdaýy paýlaşýar; diňe ýazylan ýagdaý görkezse ýalňyşlygy geçiriň.
- **Sagat we tötänleýinlik**: olary berkidiň (wagty argument edip beriň) ýa-da ulanyjydan wildcard barada soraň.
