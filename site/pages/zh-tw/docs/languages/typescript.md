---
title: "從 TypeScript 與 JavaScript 到 Ruby"
description: "TypeScript 與 JavaScript 的語法結構如何對應到 Ruby 與 Rails，以及會讓錄製案例出現差異的陷阱。"
---

# 從 TypeScript 與 JavaScript 到 Ruby

Recorder：Node adapter（模組會被 import；TypeScript 會先轉譯）。框架：Express、Fastify、Koa、NestJS 的路由會由 `analyze` 找出；React/Vue/Angular/Svelte/Next.js 頁面會變成 ERB view（請參考 frontend.md）。

## 語法結構

- **錯誤**：`throw new Error(m)` -> `raise m`（RuntimeError）；`TypeError` -> `TypeError`；`RangeError` -> `RangeError`（或 ArgumentError）；自訂的 `class X extends Error` -> `class X < StandardError`。被 reject 的 promise 就是 raise。
- **null / undefined** -> `nil`。值為 `undefined` 的物件鍵會從 `JSON.stringify` 的結果中消失；而在 Rails 的 `render json:` 中，`nil` 值會保留為 `null`。在原版依賴 undefined 鍵消失的地方，請使用 `compact`。
- **數字**：只有一種 `number` 型別。錄製結果中，整數結果會以整數呈現，帶小數的則以浮點數呈現。`Number.isInteger(5.0)` 為 true。在錄製結果顯示為整數的地方，請回傳 `Integer`。
- **真值判斷**：在 JS 中 `0`、`""`、`NaN`、`null`、`undefined` 都是 false；在 Ruby 中只有 `nil`/`false` 是。字串的 `x || default` -> `x.presence || default`，數字則用明確的零值檢查。`??` -> `x.nil? ? default : x`。
- **陣列**：`map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`。不帶比較函式的 `arr.sort()` 會**以字串**排序（`[10, 9, 1].sort() == [1, 10, 9]`）：請移植成 `sort_by(&:to_s)`。`sort((a, b) => a - b)` -> `sort`。
- **物件**會保留插入順序，但類似整數的鍵例外，JS 會把它們依遞增順序排在最前面。展開運算子 `{...a, ...b}` -> `a.merge(b)`。Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`。
- **字串**：`length` 與索引以 UTF-16 code unit 計算：一個 emoji 算 2。Ruby 計算的是 code point。凡是 emoji 或 astral 字元會影響長度、切片或索引的地方，錄製案例都會顯示出來；要讓長度一致，請使用 `s.encode("UTF-16LE").bytesize / 2`。`substring` 會把順序相反的參數對調；`slice` 接受負數。`toUpperCase` 和 `upcase` 一樣不受地區設定影響。
- **Express**：`req.params` / `req.query` / `req.body` -> `params`；`res.status(201).json(x)` -> `render json: x, status: :created`；`res.redirect(path)` -> `redirect_to path`（兩者都是 302）；middleware -> `before_action` / Rack middleware；`express.static` -> `public/`。
- **非同步**：`await` 鏈會變成一般的循序呼叫；針對 I/O 的 `Promise.all` -> 循序執行，只有當 ADR 指出延遲很重要時才使用執行緒。
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord model；Mongo 文件需要做出 schema 決策（ADR），或使用 mongoid gem。

## 陷阱

- **四捨五入**：`Math.round(-2.5) == -2`（遇到 .5 時往 +infinity 進位）；Ruby 是 `-2.5.round == -3`。請使用 `(x + 0.5).floor`。`toFixed(2)` 會依二進位值四捨五入：`(1.005).toFixed(2) == "1.00"`；Ruby 的 `format("%.2f", 1.005) == "1.00"` 也一樣，但 `1.005.round(2) == 1.01`：請使用 `format`。
- **整數除法**：`7 / 2 == 3.5`；`Math.floor(7 / 2)` 是向下取整，`Math.trunc` 是截斷（負數時結果不同）。`%` 的正負號跟隨被除數（`-7 % 2 == -1`）；Ruby 則跟隨除數（`1`）：請使用 `remainder`。
- **正規表示式**：沒有 `u` flag 時，`\w` 只比對 ASCII（和 Ruby 相同）。`/g` 搭配 `.test()` 會在多次呼叫間保留 `lastIndex` 狀態：只有在錄製結果顯示這個 bug 時才移植它。
- **日期**：`new Date(y, m, d)` 的月份從 0 開始；對只有日期的字串使用 `Date.parse` 會得到 UTC。
- **parseInt("12px") == 12**；Ruby 的 `Integer("12px")` 會拋出例外：請使用 `"12px".to_i`（但在 `parseInt` 回傳 `NaN` 的情況下，`to_i` 會回傳 0）。
- **`==` 型別轉換**（`"1" == 1`）：在錄製案例依賴這個轉換的地方，請明確移植它。
