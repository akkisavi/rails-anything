---
title: "De Python a Ruby"
description: "Cómo se traducen las construcciones de Python a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Python a Ruby

Recorder: el adaptador de Python (las funciones se importan y se llaman; el código de nivel superior
se ejecuta). Frameworks: `analyze` encuentra las rutas de Flask, FastAPI y Django.

## Construcciones

- **Errores**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; las clases de excepción propias de la
  app -> `class Name < StandardError` con el mismo nombre.
- **None** -> `nil`; los parámetros `Optional[T]` tienen `nil` por defecto. `x or default` se
  comporta igual solo cuando `x` nunca es `0`, `""`, `[]` ni `{}`: Python los trata como falsos,
  Ruby no. Usa `x.presence || default` o comprobaciones explícitas.
- **Truthiness**: `if items:` -> `if items.any?` (o `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehensions** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (estable en
  ambos); `sum` -> `sum`.
- **Strings**: `len`, los slices y los índices cuentan code points, como `String#length`/`[]` de
  Ruby; `s[a:b]` -> `s[a...b]`; `s[-1]` funciona igual; f-strings -> interpolación; `str.split()`
  sin argumento -> `split` (ambos colapsan los espacios en blanco), pero `split(" ")` difiere: Python
  conserva los strings vacíos y el `split(" ")` de Ruby funciona al estilo awk; usa `split(/ /, -1)`.
- **Los dicts** conservan el orden de inserción, como los hashes de Ruby. Las claves string siguen
  siendo strings (`"name"`), no símbolos, cuando llegan al JSON.
- **Clases**: dataclasses -> `Struct` / `Data.define` o clases normales; `@property` -> métodos de
  lectura; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: vistas -> acciones de controlador; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (o el cuerpo de error del original); ORM de
  Django -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Trampas

- **Redondeo**: `round(2.5) == 2` (la mitad al par). En Ruby `2.5.round == 3`. Usa
  `round(half: :even)`. `round(x, 2)` también redondea la mitad al par sobre el valor binario:
  `round(2.675, 2) == 2.67`.
- **División**: `/` siempre devuelve un float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); en Ruby
  `7 / 2 == 3`. Usa `fdiv` o `/ 2.0`. `//` redondea hacia abajo: `-7 // 2 == -4`, como `-7 / 2` en
  Ruby.
- **El módulo** toma el signo del divisor en ambos lenguajes (`-7 % 2 == 1`): igual.
- **Ints frente a floats**: `diff` distingue `2` de `2.0`; una función que devuelve `x / 2` devuelve
  floats incluso para `x` par.
- **Los enteros grandes** nunca desbordan en ninguno de los dos lenguajes: igual.
- **`str.isalpha`/`isdigit`** tienen en cuenta Unicode; `/[[:alpha:]]/` de Ruby también, `/[a-z]/` no.
- **Regex**: en Python `\w` y `\d` coinciden con letras y dígitos Unicode; los de Ruby son solo ASCII.
  Usa `\p{Word}` / `\p{Nd}` o `[[:alnum:]_]` cuando el original vea texto no ASCII. `re.match` ancla
  solo al principio (`\A` en Ruby); `re.fullmatch` -> `\A...\z`.
- **Ordenar tipos mezclados** lanza `TypeError` en Python; Ruby lanza `ArgumentError`.
- **Los argumentos mutables por defecto** (`def f(x=[])`) comparten estado entre llamadas; porta el
  bug solo si un caso grabado lo muestra.
- **Reloj y aleatoriedad**: fíjalos (pasa la hora como argumento) o pregunta al usuario por los
  comodines.
