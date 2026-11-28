---
title: "Go'дон Rubyге"
description: "Go конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Go'дон Rubyге

Жазгыч: көп тилдүү Go адаптери (ар бир функция үчүн түзүлгөн драйвер, `go build`). Фреймворктор:
net/http, Gin, Echo, Fiber жана chi маршруттарын `analyze` табат.

## Конструкциялар

- **Ката маани катары**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (жазгыч кайтарылган nil эмес катаны raise катары билдирет). Sentinel каталары (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Бир нече кайтарым** -> массив же кичинекей `Data.define`, экинчи маани ката болбогондо.
- **Нөл маанилер**: коюлбаган `int` — `0`, `string` — `""`, nil slice JSON'го `null` болуп өтөт, ал эми
  бош slice `[]` болот. Жазылган JSON'ду так дал келтириңиз.
- **Struct'тар** -> `Data.define` / `Struct`; JSON тегдери (`json:"user_id,omitempty"`) ачкычтарды
  жана нөл маанилердин түшүрүлүшүн аныктайт: `omitempty` үчүн `compact`/ачык текшерүүнү колдонуңуз.
- **Map'тар**: Go'до итерациянын ирети кокус; жазгыч иреттелген же өзгөрмө иретти көрсөтөт. Түп нусканын натыйжасы map'тан келсе,
  чыгарардан мурда иреттеңиз.
- **Goroutine/channel'дар** -> ырааттуу код же фондук иш болсо Active Job.
- **Handler'лер**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)`
  `msg + "\n"` маанисин text/plain катары жазат: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ошол эле таблицалардагы ActiveRecord.

## Тузактар

- **Бүтүн сан типтери**: `int32`/`int64`/`uint8` ашып кетип оролот; Ruby эч качан андай кылбайт. Оролууну
  жазылган учур ага жеткен жерде гана көчүрүңүз. Бүтүн санды бөлүү нөлгө карай кесет (`-7 / 2 == -3`): Ruby
  төмөнгө тегеректейт; `.fdiv(b).truncate` колдонуңуз. `%` бөлүнүүчүнүн белгисин алат: `remainder`.
- **Тегеректөө**: `math.Round(-2.5) == -3` (жарымы нөлдөн алыстайт), Ruby `round` сыяктуу.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Саптар — байттар**: `len(s)` байттарды санайт, `s[i]` — байт, `for i, r := range s` rune'дарды кыдырат.
  Ruby `length` символдорду санайт: түп нуска байт колдонгон жерде `bytesize` / `byteslice` колдонуңуз.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` сыяктуу Unicode билет; `strings.Fields`
  -> `split` (аргументсиз).
- **JSON ичиндеги float**: Go 1.0 камтыган float64 үчүн `1` жазат; жазуулар аны integer катары көрсөтөт.
- **time.Time** наносекунддар менен RFC 3339 форматына өтөт: `iso8601(9)` колдонуп, Go сыяктуу акыркы нөлдөрдү алып салыңыз.
