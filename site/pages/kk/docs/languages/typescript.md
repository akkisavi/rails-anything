---
title: "TypeScript және JavaScript-тен Ruby-ге"
description: "TypeScript және JavaScript конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# TypeScript және JavaScript-тен Ruby-ге

Recorder: Node адаптері (модульдер импортталады; TypeScript алдымен транспиляцияланады). `analyze` Express, Fastify, Koa, NestJS маршруттарын табады; React/Vue/Angular/Svelte/Next.js беттері ERB view-ларға айналады (frontend.md оқыңыз).

## Конструкциялар

- **Қателер**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (немесе ArgumentError); арнайы `class X extends Error` -> `class X < StandardError`. Қабылданбаған promise — қате тастау.
- **null / undefined** -> `nil`. `undefined` сақтайтын объект кілті `JSON.stringify` нәтижесінен жоғалады; `nil` мәндері Rails `render json:` нәтижесінде `null` болып қалады. Түпнұсқа undefined кілттердің жоғалуына сүйенсе `compact` қолданыңыз.
- **Сандар**: бір `number` түрі. Бүтін нәтижелер жазбаларда int, бөлшектері float ретінде оралады. `Number.isInteger(5.0)` true. Жазба бүтін санды көрсеткенде `Integer` қайтарыңыз.
- **Ақиқаттық**: JS-те `0`, `""`, `NaN`, `null`, `undefined` false; Ruby-де тек `nil`/`false`. `x || default` -> жолдар үшін `x.presence || default`, сандар үшін нөлді анық тексеру. `??` -> `x.nil? ? default : x`.
- **Массивтер**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. Салыстыру функциясынсыз `arr.sort()` **жол ретінде** сұрыптайды (`[10, 9, 1].sort() == [1, 10, 9]`): оны `sort_by(&:to_s)` түрінде көшіріңіз. `sort((a, b) => a - b)` -> `sort`.
- **Объектілер** енгізу ретін сақтайды, JS өсу ретімен алға қоятын бүтін санға ұқсас кілттерден басқа. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Жолдар**: `length` және индекстер UTF-16 код бірліктерін санайды: emoji — 2. Ruby код нүктелерін санайды. Emoji немесе astral таңбалар ұзындыққа, кесуге не индекске жеткенде жазылған жағдайлар көрсетеді; ұзындық сәйкестігі үшін `s.encode("UTF-16LE").bytesize / 2` қолданыңыз. `substring` кері аргументтердің орнын ауыстырады; `slice` теріс мәндерді қабылдайды. `toUpperCase` `upcase` сияқты locale-ге тәуелсіз.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (екеуінде де 302); middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` тізбектері қарапайым тізбекті шақыруға айналады; I/O үстіндегі `Promise.all` -> тізбекті немесе ADR-де кідіріс маңызды делінсе ғана thread.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord модельдері; Mongo құжаттарына схема шешімі (ADR) немесе mongoid gem қажет.

## Назар аударатын тұстар

- **Дөңгелектеу**: `Math.round(-2.5) == -2` (жарты мәндер +шексіздікке қарай); Ruby `-2.5.round == -3`. `(x + 0.5).floor` қолданыңыз. `toFixed(2)` екілік мәнді дөңгелектейді: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` да солай, бірақ `1.005.round(2) == 1.01`: `format` қолданыңыз.
- **Бүтін санды бөлу**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` төмен дөңгелектейді, `Math.trunc` қысқартады (теріс сандарда айырмашылық бар). `%` бөлінгіштің таңбасын алады (`-7 % 2 == -1`); Ruby бөлгіштің таңбасын алады (`1`): `remainder` қолданыңыз.
- **Regex**: `u` жалауы болмаса `\w` ASCII (Ruby сияқты). `.test()` бар `/g` шақырулар арасында `lastIndex` күйін сақтайды: қатені тек жазылғанда көшіріңіз.
- **Күндер**: `new Date(y, m, d)` айлары 0-ден басталады; тек күннен тұратын жолдың `Date.parse` нәтижесі UTC.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` қате тастайды: `"12px".to_i` қолданыңыз (бірақ `parseInt` `NaN` қайтарғанда `to_i` 0 қайтарады).
- **`==` түрлендіруі** (`"1" == 1`): жазылған жағдай соған тәуелді болса, түрлендіруді анық көшіріңіз.
