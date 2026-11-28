---
title: "Python-dan Ruby-yə"
description: "Python konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Python-dan Ruby-yə

Recorder: Python adapteri (funksiyalar import edilib çağırılır; üst səviyyəli kod işləyir). `analyze` Flask, FastAPI və Django marşrutlarını tapır.

## Konstruksiyalar

- **Xətalar**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; tətbiqin öz xəta sinifləri -> eyni adlı `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` parametrlərinin standartı `nil` olur. `x or default` yalnız `x` heç vaxt `0`, `""`, `[]` və ya `{}` olmadıqda eyni işləyir: Python bunları false sayır, Ruby yox. `x.presence || default` və ya açıq yoxlamalar istifadə edin.
- **Həqiqilik**: `if items:` -> `if items.any?` (və ya `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension-lar** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (hər ikisində stabil); `sum` -> `sum`.
- **Sətirlər**: `len`, kəsmə və indekslər Ruby `String#length`/`[]` kimi kod nöqtələrini sayır; `s[a:b]` -> `s[a...b]`; `s[-1]` eyni işləyir; f-string-lər -> interpolasiya; arqumentsiz `str.split()` -> `split` (hər ikisi boşluqları birləşdirir), lakin `split(" ")` fərqlənir: Python boş sətirləri saxlayır, Ruby `split(" ")` awk üslubundadır; `split(/ /, -1)` istifadə edin.
- **Dict-lər** Ruby hash-ləri kimi daxil edilmə sırasını saxlayır. JSON-a çatanda sətir açarları (`"name"`) simvola çevrilmir.
- **Siniflər**: dataclass-lar -> `Struct` / `Data.define` və ya sadə siniflər; `@property` -> oxuma metodları; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view-lar -> controller action-ları; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (və ya orijinalın xəta gövdəsi); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Diqqət ediləcək məqamlar

- **Yuvarlaqlaşdırma**: `round(2.5) == 2` (yarımlar cütə). Ruby `2.5.round == 3`. `round(half: :even)` istifadə edin. `round(x, 2)` də ikilik dəyərdə yarımları cütə yuvarlaqlaşdırır: `round(2.675, 2) == 2.67`.
- **Bölmə**: `/` həmişə float qaytarır (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. `fdiv` və ya `/ 2.0` istifadə edin. `//` aşağı yuvarlaqlaşdırır: `-7 // 2 == -4`, Ruby `-7 / 2` kimi.
- **Modulo** hər iki dildə bölənin işarəsini alır (`-7 % 2 == 1`): eynidir.
- **Int və float**: `diff` `2` ilə `2.0`-ı fərqləndirir; `x / 2` qaytaran funksiya cüt `x` üçün də float qaytarır.
- **Böyük tam ədədlər** hər iki dildə daşmır: eynidir.
- **`str.isalpha`/`isdigit`** Unicode-u nəzərə alır; Ruby `/[[:alpha:]]/` da belədir, `/[a-z]/` isə deyil.
- **Regex**: Python `\w`, `\d` Unicode hərf və rəqəmlərinə uyğun gəlir; Ruby-də bunlar yalnız ASCII-dir. Orijinal qeyri-ASCII mətn gördükdə `\p{Word}` / `\p{Nd}` və ya `[[:alnum:]_]` istifadə edin. `re.match` yalnız başlanğıca lövbərləyir (Ruby-də `\A`); `re.fullmatch` -> `\A...\z`.
- **Qarışıq tiplərin sıralanması** Python-da `TypeError`, Ruby-də `ArgumentError` atır.
- **Standart dəyişən arqumentlər** (`def f(x=[])`) çağırışlar arasında vəziyyəti paylaşır; bu xətanı yalnız qeydə alınmış halda göründükdə köçürün.
- **Saat və təsadüfilik**: onları sabitləyin (vaxtı ötürün) və ya istifadəçidən əvəzedicilər haqqında soruşun.
