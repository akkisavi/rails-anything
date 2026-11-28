---
title: "С TypeScript и JavaScript на Ruby"
description: "Как конструкции TypeScript и JavaScript переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С TypeScript и JavaScript на Ruby

Рекордер: адаптер Node (модули импортируются; TypeScript сначала транспилируется). Фреймворки:
маршруты Express, Fastify, Koa, NestJS находит `analyze`; страницы React/Vue/Angular/Svelte/Next.js
становятся представлениями ERB (читайте frontend.md).

## Конструкции

- **Ошибки**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (или ArgumentError); собственный `class X extends Error` ->
  `class X < StandardError`. Отклонённый промис — это выброс исключения.
- **null / undefined** -> `nil`. Ключ объекта со значением `undefined` пропадает из `JSON.stringify`;
  значения `nil` остаются `null` в `render json:` в Rails. Используйте `compact` там, где оригинал рассчитывал
  на исчезновение undefined-ключей.
- **Числа**: один тип `number`. Целые результаты в записях выглядят как int, дробные —
  как float. `Number.isInteger(5.0)` истинно. Возвращайте `Integer` там, где запись показывает int.
- **Истинность**: `0`, `""`, `NaN`, `null`, `undefined` ложны в JS; в Ruby — только `nil`/`false`.
  `x || default` -> `x.presence || default` для строк, явные проверки на ноль для чисел. `??` ->
  `x.nil? ? default : x`.
- **Массивы**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` без компаратора сортирует **как строки** (`[10, 9, 1].sort() == [1, 10, 9]`): переносите
  это как `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Объекты** сохраняют порядок вставки, кроме целочисленных ключей, которые JS ставит первыми по
  возрастанию. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Строки**: `length` и индексы считают единицы UTF-16: эмодзи — это 2. Ruby считает code points.
  Если эмодзи или астральные символы влияют на длину, срез или индекс, записанные кейсы это покажут; используйте
  `s.encode("UTF-16LE").bytesize / 2` для совпадения длины. `substring` меняет местами аргументы, переданные в обратном порядке;
  `slice` принимает отрицательные значения. `toUpperCase` не зависит от локали, как `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (302 в обоих);
  middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: цепочки `await` становятся обычными последовательными вызовами; `Promise.all` для I/O -> последовательно,
  или потоки, только если ADR говорит, что важна задержка.
- **Mongoose / Prisma / Sequelize / TypeORM** -> модели ActiveRecord; документам Mongo нужно решение о
  схеме (ADR) или гем mongoid.

## Ловушки

- **Округление**: `Math.round(-2.5) == -2` (половина к +бесконечности); в Ruby `-2.5.round == -3`. Используйте
  `(x + 0.5).floor`. `toFixed(2)` округляет двоичное значение: `(1.005).toFixed(2) == "1.00"`; в Ruby
  `format("%.2f", 1.005) == "1.00"` тоже, но `1.005.round(2) == 1.01`: используйте `format`.
- **Целочисленное деление**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` округляет вниз, `Math.trunc` отбрасывает дробную часть
  (для отрицательных чисел результаты различаются). `%` берёт знак делимого (`-7 % 2 == -1`); Ruby берёт знак
  делителя (`1`): используйте `remainder`.
- **Регулярные выражения**: без флага `u` `\w` — только ASCII (как в Ruby). `/g` с `.test()` сохраняет состояние `lastIndex`
  между вызовами: переносите этот баг, только если он записан.
- **Даты**: в `new Date(y, m, d)` месяцы начинаются с 0; `Date.parse` строки только с датой даёт UTC.
- **parseInt("12px") == 12**; `Integer("12px")` в Ruby выбрасывает исключение: используйте `"12px".to_i` (но `to_i` возвращает 0
  там, где `parseInt` возвращает `NaN`).
- **Приведение типов в `==`** (`"1" == 1`): переносите приведение явно там, где от него зависит записанный кейс.
