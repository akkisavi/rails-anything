---
title: "TypeScript жана JavaScript'тен Rubyге"
description: "TypeScript жана JavaScript конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# TypeScript жана JavaScript'тен Rubyге

Жазгыч: Node адаптери (модулдар импорттолот; TypeScript алгач трансформацияланат). Фреймворктор:
Express, Fastify, Koa, NestJS маршруттарын `analyze` табат; React/Vue/Angular/Svelte/Next.js барактары
ERB view'лерине айланат (frontend.md окуңуз).

## Конструкциялар

- **Каталар**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (же ArgumentError); ыңгайлаштырылган `class X extends Error` ->
  `class X < StandardError`. Четке кагылган promise — raise.
- **null / undefined** -> `nil`. `undefined` камтыган объект ачкычы `JSON.stringify` натыйжасынан жоголот;
  Rails `render json:` ичинде `nil` маанилери `null` болуп калат. Түп нуска undefined ачкычтарынын жоголушуна таянса,
  `compact` колдонуңуз.
- **Сандар**: бир `number` тиби. Жазууларда бүтүн натыйжалар integer, бөлчөк натыйжалар
  float болуп кайтып келет. `Number.isInteger(5.0)` true. Жазууда integer көрсөтүлсө `Integer` кайтарыңыз.
- **Чындык мааниси**: `0`, `""`, `NaN`, `null`, `undefined` JS'те false; Ruby'де `nil`/`false` гана.
  `x || default` -> саптар үчүн `x.presence || default`, сандар үчүн нөлдү ачык текшерүү. `??` ->
  `x.nil? ? default : x`.
- **Массивдер**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  Салыштыргычсыз `arr.sort()` **саптар катары** иреттейт (`[10, 9, 1].sort() == [1, 10, 9]`): муну
  `sort_by(&:to_s)` менен көчүрүңүз. `sort((a, b) => a - b)` -> `sort`.
- **Объекттер** киргизүү иретин сактайт, бүтүн сан сыяктуу ачкычтарды JS өсүү иретинде биринчи коёт.
  Spread `{...a, ...b}` -> `a.merge(b)`. Опционал чынжыр `a?.b` -> `a&.dig(:b)` / `&.`.
- **Саптар**: `length` жана индекстер UTF-16 код бирдиктерин санайт: эмодзи 2. Ruby код чекиттерин санайт.
  Эмодзи же BMP'ден тышкары символдор узундукка, кесимге же индекске жетсе, жазылган учурлар көрсөтөт; узундук дал келиши үчүн
  `s.encode("UTF-16LE").bytesize / 2` колдонуңуз. `substring` тескери аргументтерди алмаштырат;
  `slice` терс маанилерди кабыл алат. `toUpperCase` `upcase` сыяктуу locale'ге көз каранды эмес.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (экөөндө тең 302);
  middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Асинхрондуулук**: `await` чынжырлары жөнөкөй ырааттуу чакырууларга айланат; I/O үчүн `Promise.all` -> ырааттуу, же
  ADR кечигүү маанилүү дегенде гана thread'дер.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord моделдери; Mongo документтерине
  схема чечими (ADR) же mongoid gem керек.

## Тузактар

- **Тегеректөө**: `Math.round(-2.5) == -2` (жарымы оң чексиздикке); Ruby `-2.5.round == -3`. 
  `(x + 0.5).floor` колдонуңуз. `toFixed(2)` бинардык маанини тегеректейт: `(1.005).toFixed(2) == "1.00"`; Ruby'де
  `format("%.2f", 1.005) == "1.00"` дагы ушундай, бирок `1.005.round(2) == 1.01`: `format` колдонуңуз.
- **Бүтүн санды бөлүү**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` төмөнгө тегеректейт, `Math.trunc` кесет
  (терс сандар айырмаланат). `%` бөлүнүүчүнүн белгисин алат (`-7 % 2 == -1`); Ruby бөлүүчүнүн
  белгисин (`1`) алат: `remainder` колдонуңуз.
- **Regex**: `u` желеги жок болсо `\w` ASCII болот (Ruby сыяктуу). `.test()` менен `/g` `lastIndex`
  абалын чакыруулар ортосунда сактайт: ката жазылган болсо гана көчүрүңүз.
- **Даталар**: `new Date(y, m, d)` айлары 0дөн башталат; датаны гана камтыган сап үчүн `Date.parse` UTC колдонот.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` ката чыгарат: `"12px".to_i` колдонуңуз (бирок `to_i` 0 кайтарат,
  ал эми `parseInt` `NaN` кайтарат).
- **`==` менен типти мажбурлоо** (`"1" == 1`): жазылган учур ага таянса, мажбурлоону ачык көчүрүңүз.
