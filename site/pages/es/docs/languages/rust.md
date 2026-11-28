---
title: "De Rust a Ruby"
description: "Cómo se traducen las construcciones de Rust a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Rust a Ruby

Recorder: el adaptador políglota de Rust (rustc + un driver generado). Se pueden grabar las
funciones públicas. `analyze` encuentra las rutas de Axum y Actix.

## Construcciones

- **`Result<T, E>`**: `Err(e)` es un raise. Mapea las variantes del enum de errores a clases de error
  de Ruby (`class ParseError < StandardError`) o a `ArgumentError` para entradas no válidas.
  `panic!`/`unwrap` sobre `None` -> raise solo donde un caso grabado lo muestre.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (o una comprobación explícita de nil cuando
  false es un valor); `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` o clases; traits -> módulos (duck typing); enums con datos
  -> un `Data.define` por variante + `case ... in`.
- **Iteradores**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` con `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; extractors (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]` y `skip_serializing_if` deciden las claves del JSON.

## Trampas

- **Los tipos enteros** dan la vuelta en builds de release (`wrapping_*` de forma explícita) y hacen
  panic en debug: la grabación muestra cuál. Ruby nunca desborda. `/` trunca hacia cero (Ruby
  redondea hacia abajo); `%` toma el signo del dividendo (`remainder`); `rem_euclid` -> `%` para
  divisores positivos.
- **Redondeo**: `f64::round` redondea la mitad alejándose de cero, como Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` redondea la mitad al par sobre el valor binario.
- **Strings**: `len()` cuenta bytes (`bytesize`); `chars().count()` cuenta code points (`length`).
  Hacer slices por offsets de bytes provoca un panic si cae en mitad de un carácter.
- **HashMap** tiene un orden de iteración aleatorio: ordena donde la salida venga de uno; `BTreeMap`
  está ordenado.
- **Formato de floats**: `1.0_f64.to_string() == "1"`; en Ruby `1.0.to_s == "1.0"`.
