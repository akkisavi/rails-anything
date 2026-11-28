---
title: "Da Python a Ruby"
description: "Come i costrutti di Python si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Python a Ruby

Recorder: l'adapter per Python (le funzioni vengono importate e chiamate; il codice top-level viene
eseguito). Framework: le route di Flask, FastAPI e Django vengono trovate da `analyze`.

## Costrutti

- **Errori**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; le classi di eccezione dell'app ->
  `class Name < StandardError` con lo stesso nome.
- **None** -> `nil`; i parametri `Optional[T]` hanno `nil` come default. `x or default` si comporta
  allo stesso modo solo quando `x` non è mai `0`, `""`, `[]` o `{}`: Python li considera falsi, Ruby
  no. Usa `x.presence || default` o controlli espliciti.
- **Truthiness**: `if items:` -> `if items.any?` (o `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (stabile in
  entrambi); `sum` -> `sum`.
- **Stringhe**: `len`, slicing e indici contano i code point come `String#length`/`[]` di Ruby; `s[a:b]`
  -> `s[a...b]`; `s[-1]` funziona allo stesso modo; f-string -> interpolazione; `str.split()` senza
  argomenti -> `split` (entrambi comprimono gli spazi) ma `split(" ")` è diverso: Python mantiene le
  stringhe vuote, `split(" ")` di Ruby è in stile awk; usa `split(/ /, -1)`.
- I **dict** mantengono l'ordine di inserimento come gli hash di Ruby. Le chiavi stringa restano
  stringhe (`"name"`), non simboli, quando arrivano al JSON.
- **Classi**: dataclass -> `Struct` / `Data.define` o classi semplici; `@property` -> metodi reader;
  `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> action del controller; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (o il body di errore dell'originale); ORM di
  Django -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Trappole

- **Arrotondamento**: `round(2.5) == 2` (metà al pari). In Ruby `2.5.round == 3`. Usa `round(half: :even)`.
  Anche `round(x, 2)` arrotonda la metà al pari sul valore binario: `round(2.675, 2) == 2.67`.
- **Divisione**: `/` restituisce sempre un float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); in Ruby `7 / 2 == 3`.
  Usa `fdiv` o `/ 2.0`. `//` arrotonda per difetto: `-7 // 2 == -4` come `-7 / 2` di Ruby.
- Il **modulo** prende il segno del divisore in entrambi i linguaggi (`-7 % 2 == 1`): uguale.
- **Int vs float**: `diff` distingue `2` da `2.0`; una funzione che restituisce `x / 2` restituisce
  float anche per `x` pari.
- I **big int** non vanno mai in overflow in nessuno dei due linguaggi: uguale.
- **`str.isalpha`/`isdigit`** gestiscono Unicode; anche `/[[:alpha:]]/` di Ruby, `/[a-z]/` no.
- **Regex**: in Python `\w` e `\d` matchano lettere e cifre Unicode; in Ruby sono solo ASCII. Usa
  `\p{Word}` / `\p{Nd}` o `[[:alnum:]_]` quando l'originale vede testo non ASCII. `re.match` ancora
  solo all'inizio (`\A` in Ruby); `re.fullmatch` -> `\A...\z`.
- **Ordinare tipi misti** solleva `TypeError` in Python; Ruby solleva `ArgumentError`.
- Gli **argomenti di default mutabili** (`def f(x=[])`) condividono lo stato tra le chiamate; porta
  il bug solo se un caso registrato lo mostra.
- **Orologio e casualità**: fissali (passa il tempo come argomento), o chiedi all'utente delle wildcard.
