---
title: "Go-дан Ruby-ге"
description: "Go конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Go-дан Ruby-ге

Recorder: көптілді Go адаптері (әр функцияға жасалған driver, `go build`). `analyze` net/http, Gin, Echo, Fiber және chi маршруттарын табады.

## Конструкциялар

- **Қателер мән ретінде**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (recorder қайтарылған nil емес қатені raise деп хабарлайды). Sentinel қателер (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Бірнеше қайтарылатын мән** -> екінші мән қате болмаса, массив немесе шағын `Data.define`.
- **Нөлдік мәндер**: тағайындалмаған `int` — `0`, `string` — `""`; nil slice JSON-да `null`, ал бос slice `[]` болады. Жазылған JSON-ға дәл сәйкестендіріңіз.
- **Struct** -> `Data.define` / `Struct`; JSON тегтері (`json:"user_id,omitempty"`) кілттерді және нөлдік мәндердің алынып тасталуын анықтайды: `omitempty` әрекетін `compact`/анық тексерулермен көшіріңіз.
- **Map**: Go-да итерация реті кездейсоқ; recorder сұрыпталған немесе өзгермелі ретті көрсетеді. Түпнұсқа шығысы map-тен шыққан жерде басып шығармас бұрын сұрыптаңыз.
- **Goroutine/channel** -> тізбекті код немесе фондық жұмыс болғанда Active Job.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` `msg + "\n"` мәнін text/plain ретінде жазады: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> сол кестелердегі ActiveRecord.

## Назар аударатын тұстар

- **Бүтін сан түрлері**: `int32`/`int64`/`uint8` толып кеткенде айналып өтеді; Ruby-де олай емес. Бұл әрекетті тек жазылған жағдайға жеткенде көшіріңіз. Бүтін санды бөлу нөлге қарай қысқартады (`-7 / 2 == -3`): Ruby төмен дөңгелектейді; `.fdiv(b).truncate` қолданыңыз. `%` бөлінгіштің таңбасын алады: `remainder`.
- **Дөңгелектеу**: `math.Round(-2.5) == -3` (жарты мәндер нөлден алысқа), Ruby `round` сияқты. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Жолдар — байттар**: `len(s)` байттарды санайды, `s[i]` — байт, `for i, r := range s` rune бойынша өтеді. Ruby `length` таңбаларды санайды: түпнұсқа байттарды қолданғанда `bytesize` / `byteslice` пайдаланыңыз.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` сияқты Unicode-ты ескереді; `strings.Fields` -> `split` (аргументсіз).
- **JSON ішіндегі float**: Go 1.0 сақтайтын float64 үшін `1` жазады; жазбаларда ол int ретінде көрінеді.
- **time.Time** наносекундтармен RFC 3339 ретінде сериалданады: `iso8601(9)` қолданып, Go сияқты соңғы нөлдерді алып тастаңыз.
