---
title: "Go-dan Ruby-yə"
description: "Go konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Go-dan Ruby-yə

Recorder: çoxdilli Go adapteri (hər funksiya üçün yaradılmış driver, `go build`). `analyze` net/http, Gin, Echo, Fiber və chi marşrutlarını tapır.

## Konstruksiyalar

- **Xətalar dəyər kimi**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (recorder qaytarılan nil olmayan xətanı raise kimi bildirir). Sentinel xətalar (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Çoxlu qaytarılan dəyər** -> ikinci dəyər xəta deyilsə, massiv və ya kiçik `Data.define`.
- **Sıfır dəyərlər**: təyin edilməmiş `int` `0`, `string` `""` olur; nil slice JSON-da `null`, boş slice isə `[]` olur. Qeydə alınmış JSON-a tam uyğunlaşdırın.
- **Struct-lar** -> `Data.define` / `Struct`; JSON teqləri (`json:"user_id,omitempty"`) açarları və sıfır dəyərlərin buraxılıb-buraxılmamasını müəyyən edir: `omitempty` davranışını `compact`/açıq yoxlamalarla köçürün.
- **Map-lar**: Go-da iterasiya sırası təsadüfidir; recorder sıralı və ya dəyişkən sıra göstərir. Orijinalın nəticəsi map-dan gəldikdə çıxışdan əvvəl sıralayın.
- **Goroutine/channel-lar** -> ardıcıl kod, yaxud arxa plan işi idisə Active Job.
- **Handler-lər**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` `msg + "\n"` mətnini text/plain kimi yazır: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> eyni cədvəllərdə ActiveRecord.

## Diqqət ediləcək məqamlar

- **Tam ədəd tipləri**: `int32`/`int64`/`uint8` daşdıqda dövr edir; Ruby-də belə deyil. Yalnız qeydə alınmış hal buna çatdıqda bu davranışı köçürün. Tam ədəd bölməsi sıfıra doğru kəsir (`-7 / 2 == -3`): Ruby aşağı yuvarlaqlaşdırır; `.fdiv(b).truncate` istifadə edin. `%` bölünənin işarəsini alır: `remainder`.
- **Yuvarlaqlaşdırma**: `math.Round(-2.5) == -3` (yarımları sıfırdan uzağa) Ruby `round` kimidir. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Sətirlər baytlardır**: `len(s)` baytları sayır, `s[i]` baytdır, `for i, r := range s` rune-lar üzrə keçir. Ruby `length` simvolları sayır: orijinal bayt istifadə etdikdə `bytesize` / `byteslice` istifadə edin.
- **`strings.Title`, `strings.ToUpper`** Ruby `upcase` kimi Unicode-u nəzərə alır; `strings.Fields` -> `split` (arqumentsiz).
- **JSON-da float**: Go 1.0 saxlayan float64 üçün `1` yazır; qeydlərdə tam ədəd görünür.
- **time.Time** nanosaniyələrlə RFC 3339 kimi seriallaşdırılır: `iso8601(9)` istifadə edin və Go kimi sondakı sıfırları silin.
