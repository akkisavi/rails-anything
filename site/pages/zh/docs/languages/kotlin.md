---
title: "从 Kotlin 到 Ruby"
description: "Kotlin 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 Kotlin 到 Ruby

录制器：多语言 Kotlin 适配器（kotlinc + Java 驱动程序）。顶层函数可以录制。`analyze` 能识别 Ktor 和 Spring（Kotlin）的路由；Spring 相关内容参见 java.md。

## 语言结构

- **空安全**：`String?` -> 可能为 `nil`；`?.` -> `&.`；`?:` -> `||`（当 false 不是合法值时）或 `.nil? ? d : x`；`!!` -> 只有在录制的用例体现时，才抛出类似 `NoMethodError` 的错误。
- **错误**：`require(cond) { msg }` -> `raise ArgumentError, msg unless cond`；`check()` -> `RuntimeError`（IllegalStateException）；`error(msg)` -> `raise msg`。
- **数据类** -> `Data.define`（值相等，用 `with` 实现 `copy`）。
- **密封类 / `when`** -> `case ... in` 模式匹配，或按类进行 `case`。
- **集合**：`map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`。`listOf` 是不可变的：如果修改它属于 bug，就使用 `freeze`。
- **Ktor**：`get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> 路由 + `render json:`。

## 陷阱

- 数值陷阱与 Java 相同：`Int` 溢出会回绕，`/` 向零截断，`%` 的结果符号与被除数相同（`remainder`），`roundToInt()` 把 .5 向正无穷方向舍入（`2.5 -> 3`，`-2.5 -> -2`）。
- `String.length` 按 UTF-16 码元计数；在 Ruby 返回 `nil` 的情况下，`substring` 会抛出 `StringIndexOutOfBoundsException`（-> `IndexError`）。
- 对字符串调用 `toInt()` 会抛出 `NumberFormatException`（-> `ArgumentError`，与 `Integer(s)` 相同）；`toIntOrNull()` -> `Integer(s, exception: false)`。
