---
title: "Go'dan Ruby'ye"
description: "Go yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Go'dan Ruby'ye

Recorder: polyglot Go adapter'ı (her fonksiyon için üretilen bir driver, `go build`).
Framework'ler: net/http, Gin, Echo, Fiber ve chi route'larını `analyze` bulur.

## Yapılar

- **Değer olarak hatalar**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (recorder, döndürülen nil olmayan bir hatayı raise olarak raporlar). Sentinel hatalar
  (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise`
  (RuntimeError).
- **Çoklu dönüş değerleri** -> ikinci değer hata değilse bir dizi ya da küçük bir `Data.define`.
- **Sıfır değerler**: atanmamış bir `int` `0`, `string` `""` olur; nil bir slice JSON'da `null`
  olarak marshal edilirken boş bir slice `[]` olarak marshal edilir. Kaydedilen JSON ile birebir
  eşleştir.
- **Struct'lar** -> `Data.define` / `Struct`; JSON tag'leri (`json:"user_id,omitempty"`)
  anahtarları ve sıfır değerlerin atlanıp atlanmayacağını belirler: `omitempty`'yi `compact`/açık
  kontrollerle port et.
- **Map'ler**: Go'da iterasyon sırası rastgeledir; recorder sıralı ya da gürültülü bir sıra
  gösterir. Orijinalin çıktısı bir map'ten geliyorsa çıktıdan önce sırala.
- **Goroutine'ler/channel'lar** -> ardışık kod, ya da arka plan işiyse Active Job.
- **Handler'lar**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)`,
  `msg + "\n"` değerini text/plain olarak yazar: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> aynı tablolar üzerinde ActiveRecord.

## Tuzaklar

- **Tam sayı tipleri**: `int32`/`int64`/`uint8` taşar ve başa sarar; Ruby'de bu asla olmaz. Başa
  sarmayı yalnızca kaydedilen bir vakanın ulaştığı yerde port et. Tam sayı bölmesi sıfıra doğru
  keser (`-7 / 2 == -3`): Ruby aşağı yuvarlar; `.fdiv(b).truncate` kullan. `%` bölünenin işaretini
  alır: `remainder`.
- **Yuvarlama**: `math.Round(-2.5) == -3` (yarım değer sıfırdan uzağa), Ruby'nin `round` metodu
  gibi. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **String'ler byte'tır**: `len(s)` byte sayar, `s[i]` bir byte'tır, `for i, r := range s` rune'lar
  üzerinde gezinir. Ruby'de `length` karakter sayar: orijinalin byte kullandığı yerlerde `bytesize`
  / `byteslice` kullan.
- **`strings.Title`, `strings.ToUpper`**, Ruby'nin `upcase` metodu gibi Unicode'u tanır;
  `strings.Fields` -> `split` (argümansız).
- **JSON'da float'lar**: Go, 1.0 tutan bir float64 için `1` yazar; kayıtlar bunu int olarak
  gösterir.
- **time.Time** nanosaniyeli RFC 3339 olarak marshal edilir: `iso8601(9)` kullan ve sondaki sıfırları
  Go gibi kırp.
