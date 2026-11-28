---
title: "從 Kotlin 到 Ruby"
description: "Kotlin 的語法結構如何對應到 Ruby 與 Rails，以及會讓錄製案例出現差異的陷阱。"
---

# 從 Kotlin 到 Ruby

Recorder：polyglot Kotlin adapter（kotlinc + Java driver）。頂層函式可以錄製。Ktor 與 Spring（Kotlin）的路由會由 `analyze` 找出；Spring 的部分請參考 java.md。

## 語法結構

- **Null safety**：`String?` -> 可能是 `nil`；`?.` -> `&.`；`?:` -> `||`（當 false 不是合法值時）或 `.nil? ? d : x`；`!!` -> 只有在錄製案例顯示會出錯的地方，才拋出類似 `NoMethodError` 的錯誤。
- **錯誤**：`require(cond) { msg }` -> `raise ArgumentError, msg unless cond`；`check()` -> `RuntimeError`（IllegalStateException）；`error(msg)` -> `raise msg`。
- **Data class** -> `Data.define`（值相等，`copy` 對應 `with`）。
- **Sealed class / `when`** -> `case ... in` 模式比對，或依類別做 `case`。
- **集合**：`map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`。`listOf` 是不可變的：若修改它會造成 bug，請使用 `freeze`。
- **Ktor**：`get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> 路由 + `render json:`。

## 陷阱

- 數值陷阱與 Java 相同：`Int` 溢位會繞回，`/` 向零截斷，`%` 的正負號跟隨被除數（`remainder`），`roundToInt()` 遇到 .5 時往 +infinity 進位（`2.5 -> 3`，`-2.5 -> -2`）。
- `String.length` 計算的是 UTF-16 單元；在 Ruby 回傳 `nil` 的情況下，`substring` 會拋出 `StringIndexOutOfBoundsException`（-> `IndexError`）。
- 對字串呼叫 `toInt()` 會拋出 `NumberFormatException`（-> `ArgumentError`，和 `Integer(s)` 一樣）；`toIntOrNull()` -> `Integer(s, exception: false)`。
