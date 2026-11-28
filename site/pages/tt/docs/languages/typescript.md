---
title: "TypeScript һәм JavaScript-тан Ruby-га"
description: "TypeScript һәм JavaScript конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# TypeScript һәм JavaScript-тан Ruby-га

Recorder: Node адаптеры (модульләр импортлана; TypeScript башта транспиляцияләнә). `analyze` Express, Fastify, Koa, NestJS маршрутларын таба; React/Vue/Angular/Svelte/Next.js битләре ERB view-ларга әйләнә (frontend.md укыгыз).

## Конструкцияләр

- **Хаталар**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (яки ArgumentError); махсус `class X extends Error` -> `class X < StandardError`. Кире кагылган promise — хата чыгару.
- **null / undefined** -> `nil`. `undefined` саклаган объект ачкычы `JSON.stringify` нәтиҗәсеннән югала; `nil` кыйммәтләре Rails `render json:` нәтиҗәсендә `null` булып кала. Оригинал undefined ачкычларның югалуына таянганда `compact` кулланыгыз.
- **Саннар**: бер `number` төре. Бөтен нәтиҗәләр язмаларда int, вакланмалы нәтиҗәләр float булып кайта. `Number.isInteger(5.0)` true. Язма бөтен сан күрсәткәндә `Integer` кайтарыгыз.
- **Дөреслек кыйммәте**: JS-та `0`, `""`, `NaN`, `null`, `undefined` false; Ruby-да `nil`/`false` гына. `x || default` -> юллар өчен `x.presence || default`, саннар өчен нульне ачык тикшерү. `??` -> `x.nil? ? default : x`.
- **Массивлар**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. Чагыштыручысыз `arr.sort()` **юллар кебек** сортлый (`[10, 9, 1].sort() == [1, 10, 9]`): моны `sort_by(&:to_s)` итеп күчерегез. `sort((a, b) => a - b)` -> `sort`.
- **Объектлар** кертү тәртибен саклый, JS үсү тәртибендә алга куйган бөтен санга охшаш ачкычлардан кала. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Юллар**: `length` һәм индекслар UTF-16 код берәмлекләрен саный: emoji — 2. Ruby код нокталарын саный. Emoji яки astral символлар озынлыкка, кисүгә яки индекска җиткәч, язылган очраклар күрсәтәчәк; озынлык туры килсен өчен `s.encode("UTF-16LE").bytesize / 2` кулланыгыз. `substring` кире аргументларның урынын алыштыра; `slice` тискәре кыйммәтләрне кабул итә. `toUpperCase` `upcase` кебек locale-дан бәйсез.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (икесендә дә 302); middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` чылбырлары гади эзлекле чакыруларга әйләнә; I/O өстендә `Promise.all` -> эзлекле яки ADR тоткарлык мөһим дип әйткәндә генә thread-лар.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord модельләре; Mongo документларына схема карары (ADR) яки mongoid gem кирәк.

## Игътибар ителәсе үзенчәлекләр

- **Түгәрәкләү**: `Math.round(-2.5) == -2` (ярты кыйммәтләр +чиксезлеккә таба); Ruby `-2.5.round == -3`. `(x + 0.5).floor` кулланыгыз. `toFixed(2)` икеле кыйммәтне түгәрәкли: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` да шулай, ләкин `1.005.round(2) == 1.01`: `format` кулланыгыз.
- **Бөтен саннарны бүлү**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` аска түгәрәкли, `Math.trunc` кисә (тискәре саннарда аерыла). `%` бүленүченең тамгасын ала (`-7 % 2 == -1`); Ruby бүлүченең тамгасын ала (`1`): `remainder` кулланыгыз.
- **Regex**: `u` флагы булмаса `\w` ASCII (Ruby кебек). `.test()` белән `/g` чакырулар арасында `lastIndex` халәтен саклый: хатаны язылган очракта гына күчерегез.
- **Даталар**: `new Date(y, m, d)` айлары 0-дән башлана; дата гына булган юлның `Date.parse` нәтиҗәсе UTC.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` хата чыгара: `"12px".to_i` кулланыгыз (ләкин `parseInt` `NaN` кайтарганда `to_i` 0 кайтара).
- **`==` төр үзгәртүе** (`"1" == 1`): язылган очрак шуңа бәйле булганда үзгәртүне ачык күчерегез.
