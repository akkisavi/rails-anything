---
title: "Python'dan Ruby'ye"
description: "Python yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Python'dan Ruby'ye

Recorder: Python adapter'ı (fonksiyonlar import edilip çağrılır; top-level kod çalışır).
Framework'ler: Flask, FastAPI ve Django route'larını `analyze` bulur.

## Yapılar

- **Hatalar**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; uygulamanın kendi exception class'ları
  -> aynı isimle `class Name < StandardError`.
- **None** -> `nil`; `Optional[T]` parametrelerinin varsayılanı `nil` olur. `x or default` yalnızca
  `x` hiçbir zaman `0`, `""`, `[]` ya da `{}` olmadığında aynı davranır: Python bunları false sayar,
  Ruby saymaz. `x.presence || default` ya da açık kontroller kullan.
- **Truthiness**: `if items:` -> `if items.any?` (ya da `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension'lar** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (ikisi de
  stable); `sum` -> `sum`.
- **String'ler**: `len`, slicing ve indeksler, Ruby'nin `String#length`/`[]` metotları gibi code
  point sayar; `s[a:b]` -> `s[a...b]`; `s[-1]` aynı çalışır; f-string'ler -> interpolation;
  argümansız `str.split()` -> `split` (ikisi de boşlukları birleştirir) ama `split(" ")` farklıdır:
  Python boş string'leri tutar, Ruby'nin `split(" ")` metodu awk tarzıdır; `split(/ /, -1)` kullan.
- **Dict'ler**, Ruby hash'leri gibi ekleme sırasını korur. String anahtarlar JSON'a ulaştığında
  symbol değil, string (`"name"`) olarak kalır.
- **Class'lar**: dataclass'lar -> `Struct` / `Data.define` ya da düz class'lar; `@property` ->
  reader metotları; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view'lar -> controller action'ları; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (ya da orijinalin hata body'si); Django ORM ->
  ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Tuzaklar

- **Yuvarlama**: `round(2.5) == 2` (yarım değer çifte). Ruby'de `2.5.round == 3`.
  `round(half: :even)` kullan. `round(x, 2)` da binary değer üzerinde yarımı çifte yuvarlar:
  `round(2.675, 2) == 2.67`.
- **Bölme**: `/` her zaman float döndürür (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby'de `7 / 2 == 3`.
  `fdiv` ya da `/ 2.0` kullan. `//` aşağı yuvarlar: `-7 // 2 == -4`, Ruby'nin `-7 / 2` sonucu gibi.
- **Mod alma** iki dilde de bölenin işaretini alır (`-7 % 2 == 1`): aynı.
- **Int ve float**: `diff`, `2` ile `2.0` değerini ayırt eder; `x / 2` döndüren bir fonksiyon, çift
  `x` için bile float döndürür.
- **Büyük int'ler** iki dilde de asla taşmaz: aynı.
- **`str.isalpha`/`isdigit`** Unicode'u tanır; Ruby'nin `/[[:alpha:]]/` ifadesi de tanır,
  `/[a-z]/` tanımaz.
- **Regex**: Python'da `\w`, `\d` Unicode harf ve rakamlarla eşleşir; Ruby'dekiler yalnızca
  ASCII'dir. Orijinal ASCII dışı metin görüyorsa `\p{Word}` / `\p{Nd}` ya da `[[:alnum:]_]` kullan.
  `re.match` yalnızca başa sabitlenir (Ruby'de `\A`); `re.fullmatch` -> `\A...\z`.
- **Karışık tipleri sıralamak** Python'da `TypeError` fırlatır; Ruby `ArgumentError` fırlatır.
- **Değiştirilebilir varsayılan argümanlar** (`def f(x=[])`) çağrılar arasında state paylaşır; bu
  bug'ı yalnızca kaydedilen bir vaka gösteriyorsa port et.
- **Saat ve rastgelelik**: bunları sabitle (zamanı parametre olarak geçir) ya da wildcard'lar
  hakkında kullanıcıya sor.
