---
title: "De TypeScript e JavaScript para Ruby"
description: "Como as construções de TypeScript e JavaScript se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De TypeScript e JavaScript para Ruby

Recorder: o adapter Node (os módulos são importados; o TypeScript é transpilado antes). Frameworks:
as rotas de Express, Fastify, Koa e NestJS são encontradas pelo `analyze`; as páginas de
React/Vue/Angular/Svelte/Next.js viram views ERB (leia frontend.md).

## Construções

- **Erros**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (ou ArgumentError); `class X extends Error` personalizada ->
  `class X < StandardError`. Uma promise rejeitada é um raise.
- **null / undefined** -> `nil`. Uma chave de objeto com `undefined` desaparece do `JSON.stringify`;
  valores `nil` continuam como `null` no `render json:` do Rails. Use `compact` onde o original contava
  com o sumiço das chaves undefined.
- **Números**: um único tipo `number`. Resultados inteiros voltam como ints nas gravações; os
  fracionários, como floats. `Number.isInteger(5.0)` é true. Retorne `Integer` onde a gravação mostra
  ints.
- **Truthiness**: `0`, `""`, `NaN`, `null`, `undefined` são falsos em JS; em Ruby, só `nil`/`false`.
  `x || default` -> `x.presence || default` para strings, verificações explícitas de zero para números.
  `??` -> `x.nil? ? default : x`.
- **Arrays**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` sem comparador ordena **como strings** (`[10, 9, 1].sort() == [1, 10, 9]`): porte isso
  como `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Objetos** mantêm a ordem de inserção, exceto chaves que parecem inteiros, que o JS coloca primeiro
  em ordem crescente. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Strings**: `length` e os índices contam unidades de código UTF-16: um emoji conta 2. O Ruby conta
  code points. Onde emojis ou caracteres astrais chegam a um length, slice ou índice, os casos gravados
  vão mostrar isso; use `s.encode("UTF-16LE").bytesize / 2` para paridade de length. `substring` inverte
  argumentos trocados; `slice` aceita negativos. `toUpperCase` independe de locale, como `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 nos dois);
  middleware -> `before_action` / middleware Rack; `express.static` -> `public/`.
- **Async**: cadeias de `await` viram chamadas sequenciais simples; `Promise.all` sobre I/O ->
  sequencial, ou threads só quando um ADR disser que a latência importa.
- **Mongoose / Prisma / Sequelize / TypeORM** -> models ActiveRecord; documentos Mongo exigem uma
  decisão de schema (ADR) ou a gem mongoid.

## Armadilhas

- **Arredondamento**: `Math.round(-2.5) == -2` (metade em direção a +infinito); no Ruby,
  `-2.5.round == -3`. Use `(x + 0.5).floor`. `toFixed(2)` arredonda o valor binário:
  `(1.005).toFixed(2) == "1.00"`; no Ruby `format("%.2f", 1.005) == "1.00"` também, mas
  `1.005.round(2) == 1.01`: use `format`.
- **Divisão inteira**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` arredonda para baixo, `Math.trunc` trunca
  (números negativos diferem). `%` segue o sinal do dividendo (`-7 % 2 == -1`); o Ruby segue o do
  divisor (`1`): use `remainder`.
- **Regex**: sem a flag `u`, `\w` é ASCII (igual ao Ruby). `/g` com `.test()` guarda o estado de
  `lastIndex` entre chamadas: porte o bug só se ele estiver gravado.
- **Datas**: em `new Date(y, m, d)` os meses começam em 0; `Date.parse` de uma string só com data é UTC.
- **parseInt("12px") == 12**; no Ruby `Integer("12px")` lança erro: use `"12px".to_i` (mas `to_i`
  retorna 0 onde `parseInt` retorna `NaN`).
- **Coerção com `==`** (`"1" == 1`): porte a coerção explicitamente onde um caso gravado depender dela.
