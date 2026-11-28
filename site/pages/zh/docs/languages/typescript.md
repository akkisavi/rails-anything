---
title: "从 TypeScript 和 JavaScript 到 Ruby"
description: "TypeScript 和 JavaScript 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 TypeScript 和 JavaScript 到 Ruby

录制器：Node 适配器（导入模块；TypeScript 会先被转译）。框架：`analyze` 能识别 Express、Fastify、Koa、NestJS 的路由；React/Vue/Angular/Svelte/Next.js 页面会变成 ERB 视图（参见 frontend.md）。

## 语言结构

- **错误**：`throw new Error(m)` -> `raise m`（RuntimeError）；`TypeError` -> `TypeError`；`RangeError` -> `RangeError`（或 ArgumentError）；自定义的 `class X extends Error` -> `class X < StandardError`。被 reject 的 promise 相当于一次 raise。
- **null / undefined** -> `nil`。值为 `undefined` 的对象键会从 `JSON.stringify` 的结果中消失；而在 Rails 的 `render json:` 中，`nil` 值会保留为 `null`。如果原代码依赖 undefined 键消失的行为，就用 `compact`。
- **数字**：只有一种 `number` 类型。录制结果中，整数结果是 int，带小数的结果是 float。`Number.isInteger(5.0)` 为 true。录制显示为 int 的地方，就返回 `Integer`。
- **真假值**：在 JS 中，`0`、`""`、`NaN`、`null`、`undefined` 都为假；在 Ruby 中只有 `nil`/`false` 为假。对字符串，`x || default` -> `x.presence || default`；对数字要显式判断是否为零。`??` -> `x.nil? ? default : x`。
- **数组**：`map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`。不带比较函数的 `arr.sort()` 会**按字符串**排序（`[10, 9, 1].sort() == [1, 10, 9]`）：移植为 `sort_by(&:to_s)`。`sort((a, b) => a - b)` -> `sort`。
- **对象**保持插入顺序，但类似整数的键例外，JS 会把它们按升序放在最前面。展开语法 `{...a, ...b}` -> `a.merge(b)`。可选链 `a?.b` -> `a&.dig(:b)` / `&.`。
- **字符串**：`length` 和索引按 UTF-16 码元计数：一个 emoji 算 2。Ruby 按码点计数。只要 emoji 或辅助平面字符参与了长度、切片或索引运算，录制的用例就会体现出来；要让长度一致，使用 `s.encode("UTF-16LE").bytesize / 2`。`substring` 会交换顺序颠倒的参数；`slice` 接受负数。`toUpperCase` 和 `upcase` 一样与 locale 无关。
- **Express**：`req.params` / `req.query` / `req.body` -> `params`；`res.status(201).json(x)` -> `render json: x, status: :created`；`res.redirect(path)` -> `redirect_to path`（两者都是 302）；中间件 -> `before_action` / Rack 中间件；`express.static` -> `public/`。
- **异步**：`await` 链变成普通的顺序调用；针对 I/O 的 `Promise.all` -> 顺序执行，只有当 ADR 说明延迟很重要时才使用线程。
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord 模型；Mongo 文档需要做一个 schema 决策（ADR），或者使用 mongoid gem。

## 陷阱

- **舍入**：`Math.round(-2.5) == -2`（.5 向正无穷方向舍入）；而 Ruby 中 `-2.5.round == -3`。使用 `(x + 0.5).floor`。`toFixed(2)` 对二进制值做舍入：`(1.005).toFixed(2) == "1.00"`；Ruby 的 `format("%.2f", 1.005) == "1.00"` 也一样，但 `1.005.round(2) == 1.01`：所以要用 `format`。
- **整数除法**：`7 / 2 == 3.5`；`Math.floor(7 / 2)` 向下取整，`Math.trunc` 截断（负数时结果不同）。`%` 的结果符号与被除数相同（`-7 % 2 == -1`）；Ruby 则与除数相同（`1`）：使用 `remainder`。
- **正则表达式**：没有 `u` 标志时，`\w` 只匹配 ASCII（与 Ruby 相同）。带 `/g` 的正则配合 `.test()` 使用时，会在多次调用之间保留 `lastIndex` 状态：只有录制结果体现了这个 bug 时才移植它。
- **日期**：`new Date(y, m, d)` 的月份从 0 开始；`Date.parse` 解析只含日期的字符串时按 UTC 处理。
- **parseInt("12px") == 12**；Ruby 的 `Integer("12px")` 会抛出异常：使用 `"12px".to_i`（但在 `parseInt` 返回 `NaN` 的情况下，`to_i` 返回 0）。
- **`==` 类型转换**（`"1" == 1`）：如果某个录制用例依赖这种转换，就显式地移植它。
