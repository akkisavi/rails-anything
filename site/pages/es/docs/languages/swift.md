---
title: "De Swift a Ruby"
description: "Cómo se traducen las construcciones de Swift a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Swift a Ruby

Recorder: el adaptador políglota de Swift (swiftc + un driver generado). Se pueden grabar las
funciones libres y los métodos estáticos. Las rutas de Vapor se comprueban mediante el record/replay
de la app.

## Construcciones

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` con una clase de
  Ruby equivalente por cada enum de errores, o `ArgumentError` para entradas no válidas sin más.
- **Optionals**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; force unwrap `!` -> raise solo donde un caso grabado lo muestre.
- **Structs/enums**: tipos por valor -> `Data.define`; enums con valores asociados -> un
  `Data.define` por caso + `case ... in`; las claves de `Codable` deciden los nombres del JSON
  (`CodingKeys`).
- **Colecciones**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> ruta + acción; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` con el cuerpo grabado.

## Trampas

- **El desbordamiento de enteros provoca un trap** (un crash) en lugar de dar la vuelta; `&+` sí da
  la vuelta. `/` trunca hacia cero (Ruby redondea hacia abajo); `%` toma el signo del dividendo
  (`remainder`).
- **Redondeo**: `rounded()` redondea la mitad alejándose de cero (el `round` de Ruby);
  `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Strings**: `count` cuenta grapheme clusters (un emoji con tono de piel cuenta 1); el `length` de
  Ruby cuenta code points: usa `s.grapheme_clusters.length`. La indexación usa `String.Index`, no ints.
- **Dictionary** tiene un orden aleatorio: ordena donde la salida venga de uno.
