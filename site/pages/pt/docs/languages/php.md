---
title: "De PHP e Laravel para Ruby"
description: "Como as construções de PHP e Laravel se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De PHP e Laravel para Ruby

Recorder: o adapter poliglota de PHP (funções e métodos estáticos são chamados por meio de um driver
gerado). As rotas do Laravel (`Route::get`) são encontradas pelo `analyze`.

## Do Laravel para o Rails (eles são primos próximos)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (mantenha o prefixo `/api`) |
| Controller + `Request $request` | action do controller + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` com o corpo gravado |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layouts ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Model Eloquent, relações, scopes, casts | model ActiveRecord, associations, scopes, `attribute`/serializers |
| Migrations | migrations do Rails, mas mantenha primeiro as tabelas existentes (ADR) |
| Form Requests / `$request->validate([...])` | validações no model ou um form object |
| Middleware | `before_action` / middleware Rack |
| Queues / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Autenticação Sanctum / Breeze | gerador de autenticação do Rails; os hashes bcrypt são aproveitados (`$2y$` -> `$2a$`) |

## Construções

- **Erros**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; as exceções da própria aplicação mantêm
  seus nomes.
- **Arrays são maps ordenados**: um array PHP com chaves `0..n-1` é uma lista JSON; com lacunas
  (depois de `unset` ou `array_filter`), ele vira um objeto JSON. Use a semântica de `array_values`
  (`values`) onde a gravação mostra uma lista.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` é true para
  `0`, `"0"`, `""`, `[]`, `null`.
- **Strings**: `strlen` conta bytes (`bytesize`); `mb_strlen` conta caracteres (`length`).
  Concatenação com `.` -> interpolação.

## Armadilhas

- **Comparação frouxa** (`==`, `in_array` sem strict): `"1" == 1`, `"abc" == 0` (PHP 7). Porte a
  coerção explicitamente onde um caso gravado depender dela.
- **Arredondamento**: `round(2.5) == 3` e `round(-2.5) == -3` (metade para longe do zero), como o
  `round` do Ruby. `intdiv` trunca em direção a zero; `%` segue o sinal do dividendo (`remainder`); `/`
  retorna um int quando a divisão é exata (`4 / 2 === 2`) e um float caso contrário.
- **Overflow de inteiros** vira float silenciosamente.
- O `json_encode` escapa `/` como `\/` e unicode como `\uXXXX` por padrão: o texto do corpo difere, mas
  o JSON parseado é igual (o replay compara o JSON parseado).
- `sort` e `usort` não são estáveis antes do PHP 8.
