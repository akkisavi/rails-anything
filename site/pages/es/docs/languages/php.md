---
title: "De PHP y Laravel a Ruby"
description: "Cómo se traducen las construcciones de PHP y Laravel a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De PHP y Laravel a Ruby

Recorder: el adaptador políglota de PHP (las funciones y los métodos estáticos se llaman a través de
un driver generado). `analyze` encuentra las rutas de Laravel (`Route::get`).

## De Laravel a Rails (son primos cercanos)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (conserva el prefijo `/api`) |
| Controlador + `Request $request` | acción de controlador + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` con el cuerpo grabado |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layouts ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Modelo de Eloquent, relaciones, scopes, casts | modelo de ActiveRecord, asociaciones, scopes, `attribute`/serializers |
| Migraciones | migraciones de Rails, pero primero conserva las tablas existentes (ADR) |
| Form Requests / `$request->validate([...])` | validaciones del modelo o un form object |
| Middleware | `before_action` / middleware de Rack |
| Colas / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Autenticación con Sanctum / Breeze | generador de autenticación de Rails; los hashes bcrypt se mantienen (`$2y$` -> `$2a$`) |

## Construcciones

- **Errores**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; las excepciones propias de la app
  conservan sus nombres.
- **Los arrays son maps ordenados**: un array de PHP con claves `0..n-1` es una lista JSON; con huecos
  (después de `unset` o `array_filter`) se convierte en un objeto JSON. Usa la semántica de
  `array_values` (`values`) donde la grabación muestre una lista.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` es true para
  `0`, `"0"`, `""`, `[]`, `null`.
- **Strings**: `strlen` cuenta bytes (`bytesize`); `mb_strlen` cuenta caracteres (`length`).
  Concatenación con `.` -> interpolación.

## Trampas

- **Comparación laxa** (`==`, `in_array` sin modo estricto): `"1" == 1`, `"abc" == 0` (PHP 7).
  Porta la coerción de forma explícita donde un caso grabado dependa de ella.
- **Redondeo**: `round(2.5) == 3` y `round(-2.5) == -3` (la mitad alejándose de cero), como el
  `round` de Ruby. `intdiv` trunca hacia cero; `%` toma el signo del dividendo (`remainder`); `/`
  devuelve un int cuando la división es exacta (`4 / 2 === 2`) y un float en caso contrario.
- **El desbordamiento de int** se convierte en float sin avisar.
- `json_encode` escapa por defecto `/` como `\/` y Unicode como `\uXXXX`: el texto del cuerpo difiere,
  pero el JSON parseado es igual (replay compara el JSON parseado).
- `sort` y `usort` no son estables antes de PHP 8.
