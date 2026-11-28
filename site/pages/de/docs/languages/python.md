---
title: "Von Python nach Ruby"
description: "Wie Python-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Python nach Ruby

Recorder: der Python-Adapter (Funktionen werden importiert und aufgerufen; Top-Level-Code läuft).
Frameworks: Routen von Flask, FastAPI und Django findet `analyze`.

## Konstrukte

- **Fehler**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; die eigenen Exception-Klassen der App ->
  `class Name < StandardError` mit demselben Namen.
- **None** -> `nil`; `Optional[T]`-Parameter haben den Default `nil`. `x or default` verhält sich
  nur dann gleich, wenn `x` nie `0`, `""`, `[]` oder `{}` ist: Python behandelt diese als false,
  Ruby nicht. Nutze `x.presence || default` oder explizite Prüfungen.
- **Truthiness**: `if items:` -> `if items.any?` (oder `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehensions** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (in beiden
  stabil); `sum` -> `sum`.
- **Strings**: `len`, Slicing und Indizes zählen Codepoints wie Rubys `String#length`/`[]`;
  `s[a:b]` -> `s[a...b]`; `s[-1]` funktioniert gleich; f-Strings -> Interpolation; `str.split()`
  ohne Argument -> `split` (beide fassen Whitespace zusammen), aber `split(" ")` unterscheidet sich:
  Python behält leere Strings, Rubys `split(" ")` arbeitet im awk-Stil; nutze `split(/ /, -1)`.
- **Dicts** behalten die Einfügereihenfolge wie Ruby-Hashes. String-Keys bleiben Strings
  (`"name"`), keine Symbols, wenn sie im JSON landen.
- **Klassen**: Dataclasses -> `Struct` / `Data.define` oder einfache Klassen; `@property` ->
  Reader-Methoden; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: Views -> Controller-Actions; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (oder der Fehler-Body des Originals);
  Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Fallstricke

- **Runden**: `round(2.5) == 2` (Hälfte zur geraden Zahl). In Ruby `2.5.round == 3`. Nutze
  `round(half: :even)`. Auch `round(x, 2)` rundet die Hälfte zur geraden Zahl, und zwar auf dem
  Binärwert: `round(2.675, 2) == 2.67`.
- **Division**: `/` liefert immer einen Float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); in Ruby
  `7 / 2 == 3`. Nutze `fdiv` oder `/ 2.0`. `//` rundet ab: `-7 // 2 == -4` wie Rubys `-7 / 2`.
- **Modulo** übernimmt in beiden Sprachen das Vorzeichen des Divisors (`-7 % 2 == 1`): gleich.
- **Ints vs. Floats**: `diff` unterscheidet `2` von `2.0`; eine Funktion, die `x / 2` zurückgibt,
  liefert Floats, auch für gerade `x`.
- **Große Ints** laufen in keiner der beiden Sprachen über: gleich.
- **`str.isalpha`/`isdigit`** sind Unicode-fähig; Rubys `/[[:alpha:]]/` ebenfalls, `/[a-z]/` nicht.
- **Regex**: In Python matchen `\w`, `\d` Unicode-Buchstaben und -Ziffern; in Ruby nur ASCII. Nutze
  `\p{Word}` / `\p{Nd}` oder `[[:alnum:]_]`, wenn das Original Nicht-ASCII-Text sieht. `re.match`
  verankert nur am Anfang (`\A` in Ruby); `re.fullmatch` -> `\A...\z`.
- **Sortieren gemischter Typen** wirft in Python `TypeError`; Ruby wirft `ArgumentError`.
- **Veränderliche Default-Argumente** (`def f(x=[])`) teilen State über Aufrufe hinweg; portiere
  den Bug nur, wenn ein aufgezeichneter Fall ihn zeigt.
- **Uhr und Zufall**: Pinne sie (übergib die Zeit als Argument) oder frag den User nach Wildcards.
