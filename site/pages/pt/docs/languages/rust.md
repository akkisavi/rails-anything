---
title: "De Rust para Ruby"
description: "Como as construções de Rust se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Rust para Ruby

Recorder: o adapter poliglota de Rust (rustc + um driver gerado). Funções públicas podem ser gravadas.
As rotas de Axum e Actix são encontradas pelo `analyze`.

## Construções

- **`Result<T, E>`**: `Err(e)` é um raise. Mapeie as variantes do enum de erro para classes de erro do
  Ruby (`class ParseError < StandardError`) ou para `ArgumentError` em caso de entrada inválida.
  `panic!`/`unwrap` em `None` -> raise só onde um caso gravado o mostrar.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (ou verificação explícita de nil quando false é um
  valor); `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` ou classes; traits -> módulos (duck typing); enums com dados
  -> um `Data.define` por variante + `case ... in`.
- **Iterators**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` com `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; extractors (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]` e `skip_serializing_if` decidem as chaves do JSON.

## Armadilhas

- **Tipos inteiros** dão a volta em builds de release (`wrapping_*` explicitamente) e geram panic em
  debug: a gravação mostra qual dos dois. O Ruby nunca estoura. `/` trunca em direção a zero (o Ruby
  arredonda para baixo); `%` segue o sinal do dividendo (`remainder`); `rem_euclid` -> `%` para
  divisores positivos.
- **Arredondamento**: `f64::round` arredonda metade para longe do zero, como o Ruby; `round_ties_even`
  -> `round(half: :even)`. `format!("{:.2}", x)` arredonda metade para o par sobre o valor binário.
- **Strings**: `len()` conta bytes (`bytesize`); `chars().count()` conta code points (`length`).
  Fatiar por offsets de byte gera panic fora de um limite de caractere.
- **HashMap** tem ordem de iteração aleatória: ordene onde a saída vier de um; `BTreeMap` é ordenado.
- **Formatação de floats**: `1.0_f64.to_string() == "1"`; no Ruby, `1.0.to_s == "1.0"`.
