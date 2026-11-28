---
title: "Go'dan Ruby'ga"
description: "Go konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# Go'dan Ruby'ga

Recorder: ko'p tilli Go adapteri (har bir funksiya uchun yaratilgan driver, `go build`). `analyze` net/http, Gin, Echo, Fiber va chi route'larini topadi.

## Konstruksiyalar

- **Qiymat sifatidagi xatolar**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (recorder qaytarilgan nil bo'lmagan xatoni istisno sifatida bildiradi). Sentinel xatolar (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Bir nechta qaytariladigan qiymat** -> massiv yoki kichik `Data.define`, ikkinchi qiymat xato bo'lmasa.
- **Nol qiymatlar**: o'rnatilmagan `int` — `0`, `string` — `""`, nil slice JSON `null`, bo'sh slice esa `[]` bo'ladi. Yozilgan JSON'ga aniq moslang.
- **Struct'lar** -> `Data.define` / `Struct`; JSON tag'lari (`json:"user_id,omitempty"`) kalitlarni va nol qiymatlar tashlanishini belgilaydi: `omitempty`ni `compact`/aniq tekshiruvlar bilan ko'chiring.
- **Map'lar**: Go'da iteratsiya tartibi tasodifiy; recorder saralangan yoki o'zgaruvchan tartibni ko'rsatadi. Asl natija map'dan kelgan joylarda chiqarishdan oldin saralang.
- **Goroutine/channel'lar** -> ketma-ket kod yoki fon ishi bo'lsa Active Job.
- **Handler'lar**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` `msg + "\n"`ni text/plain sifatida yozadi: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ayni jadvallardagi ActiveRecord.

## Nozik jihatlar

- **Butun son turlari**: `int32`/`int64`/`uint8` toshib o'raladi; Ruby'da bunday emas. Faqat yozilgan holatda uchragan joyda o'ralishni ko'chiring. Butun son bo'linishi nol tomon yaxlitlaydi (`-7 / 2 == -3`): Ruby pastga; `.fdiv(b).truncate` ishlating. `%` bo'linuvchi ishorasini oladi: `remainder`.
- **Yaxlitlash**: `math.Round(-2.5) == -3` (yarim noldan uzoqqa), Ruby `round` kabi. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Satrlar baytlardir**: `len(s)` baytlarni sanaydi, `s[i]` bayt, `for i, r := range s` rune'larni kezadi. Ruby `length` belgilarni sanaydi: asl kod bayt ishlatganda `bytesize` / `byteslice` ishlating.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` kabi Unicode'ni biladi; `strings.Fields` -> `split` (argumentsiz).
- **JSON'dagi float**: Go 1.0 saqlovchi float64 uchun `1` yozadi; yozuv uni int sifatida ko'rsatadi.
- **time.Time** nanosekundlar bilan RFC 3339 sifatida serializatsiya qilinadi: `iso8601(9)` ishlatib, Go kabi oxirgi nollarni olib tashlang.
