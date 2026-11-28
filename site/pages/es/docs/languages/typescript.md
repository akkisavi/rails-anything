---
title: "De TypeScript y JavaScript a Ruby"
description: "Cómo se traducen las construcciones de TypeScript y JavaScript a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De TypeScript y JavaScript a Ruby

Recorder: el adaptador de Node (los módulos se importan; TypeScript se transpila antes). Frameworks:
`analyze` encuentra las rutas de Express, Fastify, Koa y NestJS; las páginas de React/Vue/Angular/Svelte/Next.js
se convierten en vistas ERB (lee frontend.md).

## Construcciones

- **Errores**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (o ArgumentError); un `class X extends Error` propio ->
  `class X < StandardError`. Una promesa rechazada es un raise.
- **null / undefined** -> `nil`. Una clave de objeto que contiene `undefined` desaparece de
  `JSON.stringify`; los valores `nil` se quedan como `null` en el `render json:` de Rails. Usa
  `compact` donde el original contaba con que las claves undefined desaparecieran.
- **Números**: un único tipo `number`. Los resultados enteros aparecen como ints en las grabaciones;
  los fraccionarios, como floats. `Number.isInteger(5.0)` es true. Devuelve `Integer` donde la
  grabación muestre ints.
- **Truthiness**: `0`, `""`, `NaN`, `null` y `undefined` son falsos en JS; en Ruby solo `nil`/`false`.
  `x || default` -> `x.presence || default` para strings, y comprobaciones explícitas de cero para
  números. `??` -> `x.nil? ? default : x`.
- **Arrays**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` sin comparador ordena **como strings** (`[10, 9, 1].sort() == [1, 10, 9]`): pórtalo
  como `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Los objetos** conservan el orden de inserción, salvo las claves con aspecto de entero, que JS
  pone primero en orden ascendente. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b`
  -> `a&.dig(:b)` / `&.`.
- **Strings**: `length` y los índices cuentan unidades de código UTF-16: un emoji cuenta 2. Ruby
  cuenta code points. Donde haya emojis o caracteres astrales que afecten a una longitud, un slice o
  un índice, los casos grabados lo mostrarán; usa `s.encode("UTF-16LE").bytesize / 2` para igualar
  la longitud. `substring` intercambia los argumentos invertidos; `slice` acepta negativos.
  `toUpperCase` no depende del locale, igual que `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 en ambos);
  middleware -> `before_action` / middleware de Rack; `express.static` -> `public/`.
- **Async**: las cadenas de `await` se convierten en llamadas secuenciales normales; `Promise.all`
  sobre I/O -> secuencial, o threads solo cuando un ADR diga que la latencia importa.
- **Mongoose / Prisma / Sequelize / TypeORM** -> modelos de ActiveRecord; los documentos de Mongo
  necesitan una decisión de esquema (ADR) o la gema mongoid.

## Trampas

- **Redondeo**: `Math.round(-2.5) == -2` (la mitad hacia +infinito); en Ruby `-2.5.round == -3`. Usa
  `(x + 0.5).floor`. `toFixed(2)` redondea el valor binario: `(1.005).toFixed(2) == "1.00"`; en Ruby
  `format("%.2f", 1.005) == "1.00"` también, pero `1.005.round(2) == 1.01`: usa `format`.
- **División entera**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` redondea hacia abajo y `Math.trunc`
  trunca (los números negativos difieren). `%` toma el signo del dividendo (`-7 % 2 == -1`); Ruby
  toma el del divisor (`1`): usa `remainder`.
- **Regex**: sin el flag `u`, `\w` es ASCII (igual que en Ruby). `/g` con `.test()` mantiene el
  estado de `lastIndex` entre llamadas: porta el bug solo si está grabado.
- **Fechas**: en `new Date(y, m, d)` los meses empiezan en 0; `Date.parse` de un string solo con
  fecha es UTC.
- **parseInt("12px") == 12**; en Ruby `Integer("12px")` lanza un error: usa `"12px".to_i` (pero
  `to_i` devuelve 0 donde `parseInt` devuelve `NaN`).
- **Coerción con `==`** (`"1" == 1`): porta la coerción de forma explícita donde un caso grabado
  dependa de ella.
