---
title: "从 Go 到 Ruby"
description: "Go 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 Go 到 Ruby

录制器：多语言 Go 适配器（为每个函数生成一个驱动程序，然后 `go build`）。框架：`analyze` 能识别 net/http、Gin、Echo、Fiber 和 chi 的路由。

## 语言结构

- **错误即值**：`return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`（录制器会把返回的非 nil error 记为一次 raise）。哨兵错误（`var ErrNotFound = errors.New(...)`）-> `class NotFound < StandardError`。`panic` -> `raise`（RuntimeError）。
- **多返回值** -> 数组或一个小的 `Data.define`，除非第二个值是 error。
- **零值**：未赋值的 `int` 是 `0`，`string` 是 `""`；nil slice 序列化为 JSON `null`，而空 slice 序列化为 `[]`。要与录制的 JSON 完全一致。
- **结构体** -> `Data.define` / `Struct`；JSON tag（`json:"user_id,omitempty"`）决定键名以及零值是否被省略：用 `compact` 或显式判断来移植 `omitempty`。
- **Map**：Go 中的遍历顺序是随机的；录制器显示的是排序后的或不稳定的顺序。只要原应用的输出来自 map，就在输出前排序。
- **Goroutine/channel** -> 顺序代码；如果它们原本是后台任务，则改用 Active Job。
- **Handler**：`w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`。Gin 的 `c.JSON(200, gin.H{...})` -> `render json: {...}`。`http.Error(w, msg, 400)` 会以 text/plain 写出 `msg + "\n"`：`render plain: "#{msg}\n", status: :bad_request`。
- **database/sql、sqlx、GORM** -> 基于相同表的 ActiveRecord。

## 陷阱

- **整数类型**：`int32`/`int64`/`uint8` 会溢出回绕；Ruby 永远不会。只有在录制的用例触及回绕时才移植它。整数除法向零截断（`-7 / 2 == -3`）：Ruby 向下取整；使用 `.fdiv(b).truncate`。`%` 的结果符号与被除数相同：使用 `remainder`。
- **舍入**：`math.Round(-2.5) == -3`（.5 远离零舍入），与 Ruby 的 `round` 相同。`math.RoundToEven` -> `round(half: :even)`。`fmt.Sprintf("%.2f")` -> `format("%.2f")`。
- **字符串就是字节**：`len(s)` 统计字节数，`s[i]` 是一个字节，`for i, r := range s` 按 rune 遍历。Ruby 的 `length` 统计字符数：在原代码使用字节的地方，使用 `bytesize` / `byteslice`。
- **`strings.Title`、`strings.ToUpper`** 与 Ruby 的 `upcase` 一样支持 Unicode；`strings.Fields` -> `split`（不带参数）。
- **JSON 中的浮点数**：对于值为 1.0 的 float64，Go 会写出 `1`；录制结果中显示为 int。
- **time.Time** 序列化为带纳秒的 RFC 3339 格式：使用 `iso8601(9)`，并像 Go 一样去掉末尾的零。
