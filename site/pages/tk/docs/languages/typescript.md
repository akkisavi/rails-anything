---
title: "TypeScript we JavaScript-den Ruby-a"
description: "TypeScript we JavaScript konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# TypeScript we JavaScript-den Ruby-a

Recorder: Node adapteri (modullar import edilýär; TypeScript ilki transpilasiýa edilýär). `analyze` Express, Fastify, Koa, NestJS route'laryny tapýar; React/Vue/Angular/Svelte/Next.js sahypalary ERB view'lara öwrülýär (frontend.md okaň).

## Konstruksiýalar

- **Ýalňyşlyklar**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (ýa-da ArgumentError); ýörite `class X extends Error` -> `class X < StandardError`. Ret edilen promise istisnadyr.
- **null / undefined** -> `nil`. `undefined` saklaýan object açary `JSON.stringify`-dan ýitýär; Rails `render json:` içinde `nil` bahalary `null` bolup galýar. Asyl kod undefined açarlaryň ýitmegine daýananda `compact` ulanyň.
- **Sanlar**: bir `number` görnüşi. Ýazgylarda bütin netijeler int, bölekli netijeler float bolup gaýdýar. `Number.isInteger(5.0)` true. Ýazgy int görkezende `Integer` gaýtaryň.
- **Dogry/ýalan bahasy**: JS-de `0`, `""`, `NaN`, `null`, `undefined` false; Ruby-da diňe `nil`/`false`. `x || default` -> setirler üçin `x.presence || default`, sanlarda noly açyk barlaň. `??` -> `x.nil? ? default : x`.
- **Massiwler**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. Deňeşdirijisiz `arr.sort()` **setir hökmünde** tertipleýär (`[10, 9, 1].sort() == [1, 10, 9]`): `sort_by(&:to_s)` görnüşinde geçiriň. `sort((a, b) => a - b)` -> `sort`.
- **Object'ler** giriziliş tertibini saklaýar, bütin sana meňzeş açarlardan başga: JS olary başda artýan tertipde goýýar. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Setirler**: `length` we indeksler UTF-16 kod birliklerini sanaýar: emoji 2. Ruby kod nokatlaryny sanaýar. Emoji ýa-da astral nyşanlar uzynlyga, slice ýa-da indekse täsir edende ýazylan ýagdaýlar görkezer; uzynlygy deňleşdirmek üçin `s.encode("UTF-16LE").bytesize / 2` ulanyň. `substring` ters argumentleri çalşýar; `slice` otrisatel bahalary alýar. `toUpperCase` `upcase` ýaly locale-e bagly däl.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (ikisinde 302); middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` zynjyrlary adaty yzygiderli çagyrmalara öwrülýär; I/O üstündäki `Promise.all` -> yzygiderli ýa-da diňe ADR gijikmäniň möhümdigini aýtsa thread'ler.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord modelleri; Mongo dokumentleri shema kararyny (ADR) ýa-da mongoid gem'ini talap edýär.

## Näziklikler

- **Tegelemek**: `Math.round(-2.5) == -2` (ýarym +tükeniksizlige tarap); Ruby `-2.5.round == -3`. `(x + 0.5).floor` ulanyň. `toFixed(2)` ikilik bahany tegeleýär: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` hem şeýle, ýöne `1.005.round(2) == 1.01`: `format` ulanyň.
- **Bütin san bölmesi**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` aşak, `Math.trunc` nola tarap tegeleýär (otrisatel sanlarda tapawutlanýar). `%` bölünijiniň alamatyny alýar (`-7 % 2 == -1`); Ruby bölüjininkini (`1`): `remainder` ulanyň.
- **Regex**: `u` baýdagy ýok bolsa `\w` ASCII (Ruby ýaly). `/g` bilen `.test()` çagyrmalaryň arasynda `lastIndex` ýagdaýyny saklaýar: ýalňyşlygy diňe ýazylan bolsa geçiriň.
- **Seneler**: `new Date(y, m, d)` aýlary 0-dan başlaýar; diňe seneli setir üçin `Date.parse` UTC.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` ýalňyşlyk çykarýar: `"12px".to_i` ulanyň (ýöne `parseInt` `NaN` gaýtaranda `to_i` 0 gaýtarýar).
- **`==` görnüşe mejbury geçirmek** (`"1" == 1`): ýazylan ýagdaý bagly bolsa, ony açyk geçiriň.
