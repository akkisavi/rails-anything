---
title: "Von PHP und Laravel nach Ruby"
description: "Wie PHP- und Laravel-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von PHP und Laravel nach Ruby

Recorder: der polyglotte PHP-Adapter (Funktionen und statische Methoden werden über einen
generierten Treiber aufgerufen). Laravel-Routen (`Route::get`) findet `analyze`.

## Von Laravel zu Rails (die beiden sind enge Verwandte)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (das Präfix `/api` beibehalten) |
| Controller + `Request $request` | Controller-Action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` mit dem aufgezeichneten Body |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB-Layouts (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent-Model, Relations, Scopes, Casts | ActiveRecord-Model, Associations, Scopes, `attribute`/Serializer |
| Migrations | Rails-Migrations, aber zuerst die bestehenden Tabellen beibehalten (ADR) |
| Form Requests / `$request->validate([...])` | Model-Validierungen oder ein Form Object |
| Middleware | `before_action` / Rack-Middleware |
| Queues / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, Credentials, `ENV` |
| Sanctum- / Breeze-Auth | Rails-Authentication-Generator; bcrypt-Hashes lassen sich übernehmen (`$2y$` -> `$2a$`) |

## Konstrukte

- **Fehler**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; die eigenen Exceptions der App behalten
  ihre Namen.
- **Arrays sind geordnete Maps**: Ein PHP-Array mit den Keys `0..n-1` ist eine JSON-Liste; mit
  Lücken (nach `unset` oder `array_filter`) wird es zu einem JSON-Objekt. Nutze die Semantik von
  `array_values` (`values`), wo die Aufzeichnung eine Liste zeigt.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` ist true für
  `0`, `"0"`, `""`, `[]`, `null`.
- **Strings**: `strlen` zählt Bytes (`bytesize`); `mb_strlen` zählt Zeichen (`length`).
  Verkettung mit `.` -> Interpolation.

## Fallstricke

- **Loser Vergleich** (`==`, `in_array` ohne strict): `"1" == 1`, `"abc" == 0` (PHP 7). Portiere
  die Coercion explizit, wo ein aufgezeichneter Fall davon abhängt.
- **Runden**: `round(2.5) == 3` und `round(-2.5) == -3` (Hälfte weg von null) wie Rubys `round`.
  `intdiv` schneidet Richtung null ab; `%` übernimmt das Vorzeichen des Dividenden (`remainder`);
  `/` liefert einen Int, wenn das Ergebnis glatt aufgeht (`4 / 2 === 2`), sonst einen Float.
- **Int-Overflow** wird stillschweigend zu einem Float.
- `json_encode` escapt standardmäßig `/` als `\/` und Unicode als `\uXXXX`: Der Body-Text
  unterscheidet sich, aber das geparste JSON ist gleich (Replay vergleicht geparstes JSON).
- `sort` und `usort` sind vor PHP 8 nicht stabil.
