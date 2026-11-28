---
title: "Go-dan Ruby-a"
description: "Go konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Go-dan Ruby-a

Recorder: köp dilli Go adapteri (her funksiýa üçin döredilen driver, `go build`). `analyze` net/http, Gin, Echo, Fiber we chi route'laryny tapýar.

## Konstruksiýalar

- **Baha hökmünde ýalňyşlyklar**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (recorder gaýtarylan nil däl ýalňyşlygy istisna hökmünde habar berýär). Sentinel ýalňyşlyklar (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Birnäçe gaýtarylýan baha** -> massiw ýa-da kiçi `Data.define`, ikinji baha ýalňyşlyk bolmasa.
- **Nol bahalar**: bellenmedik `int` — `0`, `string` — `""`, nil slice JSON `null`, boş slice bolsa `[]` bolýar. Ýazylan JSON bilen takyk gabat getiriň.
- **Struct'lar** -> `Data.define` / `Struct`; JSON tag'lary (`json:"user_id,omitempty"`) açarlary we nol bahalaryň taşlanýandygyny kesgitleýär: `omitempty`-ni `compact`/açyk barlaglar bilen geçiriň.
- **Map'lar**: Go-da iterasiýa tertibi tötänleýin; recorder tertiplenen ýa-da üýtgäp durýan tertibi görkezýär. Asyl çykyş map-dan gelen ýerlerde çykarmakdan öň tertipläň.
- **Goroutine/channel'lar** -> yzygiderli kod ýa-da fon işi bolsa Active Job.
- **Handler'ler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` `msg + "\n"`-i text/plain hökmünde ýazýar: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> şol bir tablisalardaky ActiveRecord.

## Näziklikler

- **Bütin san görnüşleri**: `int32`/`int64`/`uint8` daşyp aýlanýar; Ruby-da beýle däl. Diňe ýazylan ýagdaý duşanda aýlanmany geçiriň. Bütin san bölmesi nola tarap tegeleýär (`-7 / 2 == -3`): Ruby aşak; `.fdiv(b).truncate` ulanyň. `%` bölünijiniň alamatyny alýar: `remainder`.
- **Tegelemek**: `math.Round(-2.5) == -3` (ýarym noldan daşlaşýar), Ruby `round` ýaly. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Setirler baýtlardyr**: `len(s)` baýtlary sanaýar, `s[i]` baýt, `for i, r := range s` rune'lary gezýär. Ruby `length` nyşanlary sanaýar: asyl kod baýt ulansa `bytesize` / `byteslice` ulanyň.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` ýaly Unicode-ny bilýär; `strings.Fields` -> `split` (argumentsiz).
- **JSON-daky float**: Go 1.0 saklaýan float64 üçin `1` ýazýar; ýazgy ony int hökmünde görkezýär.
- **time.Time** nanosekuntlar bilen RFC 3339 görnüşinde serializasiýa edilýär: `iso8601(9)` ulanyp, Go ýaly soňky nollary aýryň.
