---
title: "從 Go 到 Ruby"
description: "Go 的語法結構如何對應到 Ruby 與 Rails，以及會讓錄製案例出現差異的陷阱。"
---

# 從 Go 到 Ruby

Recorder：polyglot Go adapter（每個函式產生一個 driver，再執行 `go build`）。框架：net/http、Gin、Echo、Fiber 與 chi 的路由會由 `analyze` 找出。

## 語法結構

- **錯誤即值**：`return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`（recorder 會把回傳的非 nil error 回報為 raise）。Sentinel error（`var ErrNotFound = errors.New(...)`）-> `class NotFound < StandardError`。`panic` -> `raise`（RuntimeError）。
- **多個回傳值** -> 陣列或小型的 `Data.define`，除非第二個值是 error。
- **零值**：未設定的 `int` 是 `0`，`string` 是 `""`；nil slice 序列化成 JSON 時是 `null`，空 slice 則是 `[]`。請完全符合錄製下來的 JSON。
- **Struct** -> `Data.define` / `Struct`；JSON tag（`json:"user_id,omitempty"`）決定鍵名以及是否省略零值：用 `compact` 或明確的檢查來移植 `omitempty`。
- **Map**：Go 的迭代順序是隨機的；recorder 會顯示排序過或帶雜訊的順序。凡是原版輸出來自 map 的地方，輸出前都要先排序。
- **Goroutine/channel** -> 循序執行的程式碼；若原本是背景工作則改用 Active Job。
- **Handler**：`w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`。Gin 的 `c.JSON(200, gin.H{...})` -> `render json: {...}`。`http.Error(w, msg, 400)` 會以 text/plain 寫出 `msg + "\n"`：`render plain: "#{msg}\n", status: :bad_request`。
- **database/sql、sqlx、GORM** -> 在相同資料表上使用 ActiveRecord。

## 陷阱

- **整數型別**：`int32`/`int64`/`uint8` 溢位時會繞回；Ruby 永遠不會。只有在錄製案例觸及的地方才移植繞回行為。整數除法向零截斷（`-7 / 2 == -3`）：Ruby 是向下取整；請使用 `.fdiv(b).truncate`。`%` 的正負號跟隨被除數：使用 `remainder`。
- **四捨五入**：`math.Round(-2.5) == -3`（遠離零進位），和 Ruby 的 `round` 一樣。`math.RoundToEven` -> `round(half: :even)`。`fmt.Sprintf("%.2f")` -> `format("%.2f")`。
- **字串就是位元組**：`len(s)` 計算的是位元組，`s[i]` 是一個位元組，`for i, r := range s` 則是逐一走訪 rune。Ruby 的 `length` 計算的是字元：在原版使用位元組的地方，請改用 `bytesize` / `byteslice`。
- **`strings.Title`、`strings.ToUpper`** 和 Ruby 的 `upcase` 一樣支援 Unicode；`strings.Fields` -> `split`（不帶參數）。
- **JSON 中的浮點數**：值為 1.0 的 float64，Go 會寫成 `1`；錄製結果會把它顯示為整數。
- **time.Time** 會序列化為帶奈秒的 RFC 3339：使用 `iso8601(9)`，並像 Go 一樣去掉結尾的零。
