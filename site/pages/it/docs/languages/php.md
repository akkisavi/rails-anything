---
title: "Da PHP e Laravel a Ruby"
description: "Come i costrutti di PHP e Laravel si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da PHP e Laravel a Ruby

Recorder: l'adapter poliglotta per PHP (funzioni e metodi statici vengono chiamati tramite un driver
generato). Le route di Laravel (`Route::get`) vengono trovate da `analyze`.

## Da Laravel a Rails (sono cugini stretti)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (mantieni il prefisso `/api`) |
| Controller + `Request $request` | action del controller + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` con il body registrato |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layout ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Model Eloquent, relazioni, scope, cast | model ActiveRecord, associazioni, scope, `attribute`/serializer |
| Migration | migration di Rails, ma prima mantieni le tabelle esistenti (ADR) |
| Form Request / `$request->validate([...])` | validazioni del model o un form object |
| Middleware | `before_action` / middleware Rack |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Auth con Sanctum / Breeze | generatore di autenticazione di Rails; gli hash bcrypt si portano dietro (`$2y$` -> `$2a$`) |

## Costrutti

- **Errori**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; le eccezioni dell'app mantengono i
  loro nomi.
- **Gli array sono map ordinate**: un array PHP con chiavi `0..n-1` è una lista JSON; con dei buchi
  (dopo `unset` o `array_filter`) diventa un oggetto JSON. Usa la semantica di `array_values`
  (`values`) dove la registrazione mostra una lista.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` è true per
  `0`, `"0"`, `""`, `[]`, `null`.
- **Stringhe**: `strlen` conta i byte (`bytesize`); `mb_strlen` conta i caratteri (`length`).
  La concatenazione con `.` -> interpolazione.

## Trappole

- **Confronto debole** (`==`, `in_array` senza strict): `"1" == 1`, `"abc" == 0` (PHP 7). Porta la
  coercizione in modo esplicito dove un caso registrato dipende da essa.
- **Arrotondamento**: `round(2.5) == 3` e `round(-2.5) == -3` (metà lontano da zero) come `round` di Ruby.
  `intdiv` tronca verso zero; `%` prende il segno del dividendo (`remainder`); `/` restituisce un int
  quando la divisione è esatta (`4 / 2 === 2`) e un float altrimenti.
- L'**overflow degli int** si trasforma in float in silenzio.
- `json_encode` di default fa l'escape di `/` come `\/` e dell'unicode come `\uXXXX`: il testo del
  body è diverso ma il JSON parsato è uguale (il replay confronta il JSON parsato).
- `sort` e `usort` non sono stabili prima di PHP 8.
