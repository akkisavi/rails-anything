---
title: "З TypeScript і JavaScript на Ruby"
description: "Як конструкції TypeScript і JavaScript відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З TypeScript і JavaScript на Ruby

Рекордер: адаптер Node (модулі імпортуються; TypeScript спершу транспілюється). Фреймворки:
маршрути Express, Fastify, Koa, NestJS знаходить `analyze`; сторінки React/Vue/Angular/Svelte/Next.js
стають ERB-представленнями (читайте frontend.md).

## Конструкції

- **Помилки**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (або ArgumentError); власний `class X extends Error` ->
  `class X < StandardError`. Відхилений promise — це raise.
- **null / undefined** -> `nil`. Ключ об'єкта зі значенням `undefined` зникає з `JSON.stringify`;
  значення `nil` лишаються `null` у `render json:` у Rails. Використовуйте `compact` там, де оригінал
  покладався на зникнення ключів з undefined.
- **Числа**: один тип `number`. Цілочисельні результати в записах повертаються як int, дробові — як
  float. `Number.isInteger(5.0)` істинне. Повертайте `Integer` там, де запис показує int.
- **Істинність**: `0`, `""`, `NaN`, `null`, `undefined` у JS хибні; у Ruby — лише `nil`/`false`.
  `x || default` -> `x.presence || default` для рядків, явні перевірки на нуль для чисел. `??` ->
  `x.nil? ? default : x`.
- **Масиви**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` без компаратора сортує **як рядки** (`[10, 9, 1].sort() == [1, 10, 9]`): портуйте
  це як `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Об'єкти** зберігають порядок вставлення, крім ключів, схожих на цілі числа: JS ставить їх першими
  за зростанням. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Рядки**: `length` та індекси рахують кодові одиниці UTF-16: емодзі — це 2. Ruby рахує кодові
  точки. Там, де емодзі або астральні символи потрапляють у довжину, зріз чи індекс, це покажуть
  записані кейси; для збігу довжини використовуйте `s.encode("UTF-16LE").bytesize / 2`. `substring`
  міняє місцями переставлені аргументи; `slice` приймає від'ємні. `toUpperCase` не залежить від
  локалі, як `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 в обох);
  middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: ланцюжки `await` стають звичайними послідовними викликами; `Promise.all` над I/O ->
  послідовно, або потоки лише тоді, коли ADR каже, що затримка важлива.
- **Mongoose / Prisma / Sequelize / TypeORM** -> моделі ActiveRecord; документам Mongo потрібне
  рішення щодо схеми (ADR) або gem mongoid.

## Пастки

- **Округлення**: `Math.round(-2.5) == -2` (половина до +нескінченності); у Ruby `-2.5.round == -3`.
  Використовуйте `(x + 0.5).floor`. `toFixed(2)` округлює двійкове значення: `(1.005).toFixed(2) == "1.00"`;
  у Ruby `format("%.2f", 1.005) == "1.00"` теж, але `1.005.round(2) == 1.01`: використовуйте `format`.
- **Ціле ділення**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` округлює вниз, `Math.trunc` відкидає дробову
  частину (для від'ємних чисел результати різні). `%` бере знак діленого (`-7 % 2 == -1`); Ruby бере
  знак дільника (`1`): використовуйте `remainder`.
- **Регулярні вирази**: без прапорця `u` `\w` — ASCII (так само, як у Ruby). `/g` з `.test()` зберігає
  стан `lastIndex` між викликами: портуйте цей баг, лише якщо його записано.
- **Дати**: у `new Date(y, m, d)` місяці починаються з 0; `Date.parse` рядка лише з датою дає UTC.
- **parseInt("12px") == 12**; у Ruby `Integer("12px")` кидає виняток: використовуйте `"12px".to_i`
  (але `to_i` повертає 0 там, де `parseInt` повертає `NaN`).
- **Приведення типів у `==`** (`"1" == 1`): портуйте приведення явно там, де від нього залежить
  записаний кейс.
