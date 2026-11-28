---
title: "Da TypeScript e JavaScript a Ruby"
description: "Come i costrutti di TypeScript e JavaScript si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da TypeScript e JavaScript a Ruby

Recorder: l'adapter per Node (i moduli vengono importati; TypeScript viene prima transpilato).
Framework: le route di Express, Fastify, Koa e NestJS vengono trovate da `analyze`; le pagine
React/Vue/Angular/Svelte/Next.js diventano view ERB (leggi frontend.md).

## Costrutti

- **Errori**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (o ArgumentError); `class X extends Error` personalizzata ->
  `class X < StandardError`. Una promise rifiutata è un raise.
- **null / undefined** -> `nil`. Una chiave di un oggetto che contiene `undefined` sparisce da
  `JSON.stringify`; i valori `nil` restano `null` nel `render json:` di Rails. Usa `compact` dove
  l'originale contava sulla scomparsa delle chiavi undefined.
- **Numeri**: un solo tipo `number`. Nelle registrazioni i risultati interi tornano come int, quelli
  frazionari come float. `Number.isInteger(5.0)` è true. Restituisci `Integer` dove la registrazione
  mostra degli int.
- **Truthiness**: `0`, `""`, `NaN`, `null`, `undefined` sono falsi in JS; in Ruby solo `nil`/`false`.
  `x || default` -> `x.presence || default` per le stringhe, controlli espliciti sullo zero per i
  numeri. `??` -> `x.nil? ? default : x`.
- **Array**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` senza comparatore ordina **come stringhe** (`[10, 9, 1].sort() == [1, 10, 9]`): portalo
  come `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- Gli **oggetti** mantengono l'ordine di inserimento, tranne le chiavi simili a interi, che JS mette
  per prime in ordine crescente. Lo spread `{...a, ...b}` -> `a.merge(b)`. L'optional chaining
  `a?.b` -> `a&.dig(:b)` / `&.`.
- **Stringhe**: `length` e gli indici contano le code unit UTF-16: un'emoji vale 2. Ruby conta i code
  point. Dove emoji o caratteri astrali finiscono in una length, uno slice o un indice, i casi
  registrati lo mostreranno; usa `s.encode("UTF-16LE").bytesize / 2` per avere la stessa length.
  `substring` scambia gli argomenti invertiti; `slice` accetta valori negativi. `toUpperCase` non
  dipende dal locale, come `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 in entrambi);
  middleware -> `before_action` / middleware Rack; `express.static` -> `public/`.
- **Async**: le catene di `await` diventano semplici chiamate sequenziali; `Promise.all` su I/O ->
  sequenziale, o thread solo quando un ADR dice che la latenza conta.
- **Mongoose / Prisma / Sequelize / TypeORM** -> model ActiveRecord; i documenti Mongo richiedono una
  decisione sullo schema (ADR) o la gem mongoid.

## Trappole

- **Arrotondamento**: `Math.round(-2.5) == -2` (metà verso +infinito); in Ruby `-2.5.round == -3`. Usa
  `(x + 0.5).floor`. `toFixed(2)` arrotonda il valore binario: `(1.005).toFixed(2) == "1.00"`; anche in
  Ruby `format("%.2f", 1.005) == "1.00"`, ma `1.005.round(2) == 1.01`: usa `format`.
- **Divisione intera**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` arrotonda per difetto, `Math.trunc`
  tronca (con i numeri negativi la differenza si vede). `%` prende il segno del dividendo
  (`-7 % 2 == -1`); Ruby quello del divisore (`1`): usa `remainder`.
- **Regex**: senza il flag `u`, `\w` è ASCII (come in Ruby). `/g` con `.test()` mantiene lo stato di
  `lastIndex` tra le chiamate: porta il bug solo se è registrato.
- **Date**: in `new Date(y, m, d)` i mesi partono da 0; `Date.parse` di una stringa con la sola data
  è in UTC.
- **parseInt("12px") == 12**; in Ruby `Integer("12px")` solleva un'eccezione: usa `"12px".to_i` (ma
  `to_i` restituisce 0 dove `parseInt` restituisce `NaN`).
- **Coercizione con `==`** (`"1" == 1`): porta la coercizione in modo esplicito dove un caso
  registrato dipende da essa.
