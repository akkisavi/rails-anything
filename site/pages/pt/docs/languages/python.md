---
title: "De Python para Ruby"
description: "Como as construções de Python se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Python para Ruby

Recorder: o adapter Python (as funções são importadas e chamadas; o código de nível superior é
executado). Frameworks: as rotas de Flask, FastAPI e Django são encontradas pelo `analyze`.

## Construções

- **Erros**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; as classes de exceção da própria aplicação
  -> `class Name < StandardError` com o mesmo nome.
- **None** -> `nil`; parâmetros `Optional[T]` têm `nil` como padrão. `x or default` só se comporta igual
  quando `x` nunca é `0`, `""`, `[]` ou `{}`: o Python os trata como falsos, o Ruby não. Use
  `x.presence || default` ou verificações explícitas.
- **Truthiness**: `if items:` -> `if items.any?` (ou `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehensions** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (estável nos
  dois); `sum` -> `sum`.
- **Strings**: `len`, slicing e índices contam code points como `String#length`/`[]` do Ruby; `s[a:b]`
  -> `s[a...b]`; `s[-1]` funciona igual; f-strings -> interpolação; `str.split()` sem argumento
  -> `split` (os dois colapsam espaços em branco), mas `split(" ")` difere: o Python mantém strings
  vazias, o `split(" ")` do Ruby é no estilo awk; use `split(/ /, -1)`.
- **Dicts** mantêm a ordem de inserção, como os hashes do Ruby. Chaves string continuam strings
  (`"name"`), não symbols, quando chegam ao JSON.
- **Classes**: dataclasses -> `Struct` / `Data.define` ou classes simples; `@property` -> métodos
  leitores; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: views -> actions de controller; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (ou o corpo de erro do original); ORM do Django ->
  ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Armadilhas

- **Arredondamento**: `round(2.5) == 2` (metade para o par). No Ruby, `2.5.round == 3`. Use
  `round(half: :even)`. `round(x, 2)` também arredonda metade para o par sobre o valor binário:
  `round(2.675, 2) == 2.67`.
- **Divisão**: `/` sempre retorna float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); no Ruby, `7 / 2 == 3`.
  Use `fdiv` ou `/ 2.0`. `//` arredonda para baixo: `-7 // 2 == -4`, como o `-7 / 2` do Ruby.
- **Módulo** segue o sinal do divisor nas duas linguagens (`-7 % 2 == 1`): igual.
- **Ints vs floats**: o `diff` diferencia `2` de `2.0`; uma função que retorna `x / 2` retorna floats
  mesmo para `x` par.
- **Inteiros grandes** nunca estouram em nenhuma das linguagens: igual.
- **`str.isalpha`/`isdigit`** reconhecem Unicode; `/[[:alpha:]]/` do Ruby também, `/[a-z]/` não.
- **Regex**: no Python, `\w` e `\d` casam letras e dígitos Unicode; no Ruby, só ASCII. Use
  `\p{Word}` / `\p{Nd}` ou `[[:alnum:]_]` quando o original recebe texto não ASCII. `re.match` ancora
  só no início (`\A` no Ruby); `re.fullmatch` -> `\A...\z`.
- **Ordenar tipos misturados** lança `TypeError` no Python; o Ruby lança `ArgumentError`.
- **Argumentos padrão mutáveis** (`def f(x=[])`) compartilham estado entre chamadas; porte o bug só se
  um caso gravado o mostrar.
- **Relógio e aleatoriedade**: fixe-os (passe o tempo como parâmetro) ou pergunte ao usuário sobre
  curingas.
