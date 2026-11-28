---
title: "De Kotlin a Ruby"
description: "Cómo se traducen las construcciones de Kotlin a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Kotlin a Ruby

Recorder: el adaptador políglota de Kotlin (kotlinc + el driver de Java). Se pueden grabar las
funciones de nivel superior. `analyze` encuentra las rutas de Ktor y de Spring (Kotlin); para
Spring, lee java.md.

## Construcciones

- **Null safety**: `String?` -> puede ser `nil`; `?.` -> `&.`; `?:` -> `||` (cuando false no es un
  valor) o `.nil? ? d : x`; `!!` -> lanza errores del tipo `NoMethodError` solo donde un caso grabado
  lo muestre.
- **Errores**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data classes** -> `Data.define` (igualdad por valor, `with` para `copy`).
- **Sealed classes / `when`** -> un pattern matching con `case ... in` o un `case` sobre la clase.
- **Colecciones**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` es inmutable: usa `freeze` si mutarla
  sería un bug.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> ruta + `render json:`.

## Trampas

- Las mismas trampas numéricas que en Java: el desbordamiento de `Int` da la vuelta, `/` trunca
  hacia cero, `%` toma el signo del dividendo (`remainder`) y `roundToInt()` redondea la mitad hacia
  arriba, hacia +infinito (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` cuenta unidades UTF-16; `substring` lanza `StringIndexOutOfBoundsException`
  (-> `IndexError`) donde Ruby devuelve `nil`.
- `toInt()` sobre un string lanza `NumberFormatException` (-> `ArgumentError`, como `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.
