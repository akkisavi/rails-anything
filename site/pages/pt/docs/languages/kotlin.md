---
title: "De Kotlin para Ruby"
description: "Como as construções de Kotlin se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Kotlin para Ruby

Recorder: o adapter poliglota de Kotlin (kotlinc + o driver Java). Funções de nível superior podem
ser gravadas. As rotas de Ktor e Spring (Kotlin) são encontradas pelo `analyze`; leia java.md para o
Spring.

## Construções

- **Null safety**: `String?` -> pode ser `nil`; `?.` -> `&.`; `?:` -> `||` (quando false não é um
  valor) ou `.nil? ? d : x`; `!!` -> lance erros parecidos com `NoMethodError` só onde um caso gravado
  o mostrar.
- **Erros**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data classes** -> `Data.define` (igualdade por valor, `with` no lugar de `copy`).
- **Sealed classes / `when`** -> um pattern match `case ... in` ou `case` pela classe.
- **Coleções**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` é imutável: use `freeze` se uma mutação
  for um bug.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> rota + `render json:`.

## Armadilhas

- As mesmas armadilhas numéricas do Java: o overflow de `Int` dá a volta, `/` trunca em direção a zero,
  `%` segue o sinal do dividendo (`remainder`), `roundToInt()` arredonda metade para cima, em direção a
  +infinito (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` conta unidades UTF-16; `substring` lança `StringIndexOutOfBoundsException`
  (-> `IndexError`) onde o Ruby retorna `nil`.
- `toInt()` em uma string lança `NumberFormatException` (-> `ArgumentError`, como `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.
