---
title: "З Go на Ruby"
description: "Як конструкції Go відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З Go на Ruby

Рекордер: поліглотний адаптер Go (згенерований драйвер для кожної функції, `go build`). Фреймворки:
маршрути net/http, Gin, Echo, Fiber і chi знаходить `analyze`.

## Конструкції

- **Помилки як значення**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (рекордер подає повернуту не-nil помилку як raise). Sentinel-помилки (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Кілька значень, що повертаються** -> масив або невеликий `Data.define`, якщо друге значення не помилка.
- **Нульові значення**: невстановлений `int` дорівнює `0`, `string` — `""`, nil-зріз серіалізується в
  JSON як `null`, а порожній зріз — як `[]`. Відтворюйте записаний JSON точно.
- **Структури** -> `Data.define` / `Struct`; JSON-теги (`json:"user_id,omitempty"`) визначають ключі
  і те, чи відкидаються нульові значення: портуйте `omitempty` через `compact`/явні перевірки.
- **Мапи**: порядок перебору в Go випадковий; рекордер показує відсортований або шумний порядок.
  Сортуйте перед виводом скрізь, де вивід оригіналу походив із мапи.
- **Горутини/канали** -> послідовний код або Active Job, якщо це була фонова робота.
- **Обробники**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` пише
  `msg + "\n"` як text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord на тих самих таблицях.

## Пастки

- **Цілі типи**: `int32`/`int64`/`uint8` переповнюються й загортаються; Ruby — ніколи. Портуйте
  загортання лише там, де до нього доходить записаний кейс. Ціле ділення відкидає дробову частину в бік
  нуля (`-7 / 2 == -3`): Ruby округлює вниз; використовуйте `.fdiv(b).truncate`. `%` бере знак
  діленого: `remainder`.
- **Округлення**: `math.Round(-2.5) == -3` (половина від нуля), як `round` у Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Рядки — це байти**: `len(s)` рахує байти, `s[i]` — це байт, `for i, r := range s` іде по рунах.
  `length` у Ruby рахує символи: використовуйте `bytesize` / `byteslice` там, де оригінал працює з байтами.
- **`strings.Title`, `strings.ToUpper`** враховують Unicode, як `upcase` у Ruby; `strings.Fields`
  -> `split` (без аргументу).
- **Float у JSON**: Go пише `1` для float64 зі значенням 1.0; записи показують його як int.
- **time.Time** серіалізується як RFC 3339 з наносекундами: `iso8601(9)` і обрізання кінцевих нулів,
  як у Go.
