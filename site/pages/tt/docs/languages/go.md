---
title: "Go-дан Ruby-га"
description: "Go конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Go-дан Ruby-га

Recorder: күптелле Go адаптеры (һәр функция өчен ясалган driver, `go build`). `analyze` net/http, Gin, Echo, Fiber һәм chi маршрутларын таба.

## Конструкцияләр

- **Хаталар кыйммәт буларак**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (recorder кайтарылган nil булмаган хатаны raise дип хәбәр итә). Sentinel хаталар (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Берничә кайтарылган кыйммәт** -> икенче кыйммәт хата булмаса, массив яки кечкенә `Data.define`.
- **Нуль кыйммәтләре**: билгеләнмәгән `int` — `0`, `string` — `""`; nil slice JSON-да `null`, буш slice `[]` була. Язылган JSON-га төгәл туры китерегез.
- **Struct** -> `Data.define` / `Struct`; JSON теглары (`json:"user_id,omitempty"`) ачкычларны һәм нуль кыйммәтләрен төшереп калдыруны билгели: `omitempty` тәртибен `compact`/ачык тикшерүләр белән күчерегез.
- **Map**: Go-да итерация тәртибе очраклы; recorder сортланган яки үзгәрүчән тәртип күрсәтә. Оригинал нәтиҗәсе map-тан килгәндә чыгарыр алдыннан сортлагыз.
- **Goroutine/channel** -> эзлекле код яки фон эше булса Active Job.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` `msg + "\n"` кыйммәтен text/plain итеп яза: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> шул ук таблицаларда ActiveRecord.

## Игътибар ителәсе үзенчәлекләр

- **Бөтен сан төрләре**: `int32`/`int64`/`uint8` ташыганда әйләнеп чыга; Ruby-да алай түгел. Бу тәртипне язылган очрак аңа җиткәндә генә күчерегез. Бөтен саннарны бүлү нульгә таба кисә (`-7 / 2 == -3`): Ruby аска түгәрәкли; `.fdiv(b).truncate` кулланыгыз. `%` бүленүченең тамгасын ала: `remainder`.
- **Түгәрәкләү**: `math.Round(-2.5) == -3` (ярты кыйммәтләр нульдән еракка), Ruby `round` кебек. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Юллар — байтлар**: `len(s)` байтларны саный, `s[i]` — байт, `for i, r := range s` rune буенча үтә. Ruby `length` символларны саный: оригинал байтлар кулланганда `bytesize` / `byteslice` кулланыгыз.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` кебек Unicode-ны исәпкә ала; `strings.Fields` -> `split` (аргументсыз).
- **JSON эчендә float**: Go 1.0 саклаган float64 өчен `1` яза; язмаларда ул int булып күренә.
- **time.Time** наносекундлар белән RFC 3339 рәвешендә сериаллаштырыла: `iso8601(9)` кулланыгыз һәм Go кебек ахырдагы нульләрне кисегез.
