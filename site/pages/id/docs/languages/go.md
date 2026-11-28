---
title: "Go ke Ruby"
description: "Bagaimana konstruksi Go dipetakan ke Ruby dan Rails, serta jebakan yang membuat case terekam berbeda."
---

# Go ke Ruby

Recorder: adapter Go polyglot (driver yang dibuat otomatis per fungsi, `go build`). Framework:
route net/http, Gin, Echo, Fiber, dan chi ditemukan oleh `analyze`.

## Konstruksi

- **Error sebagai nilai**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (recorder melaporkan error non-nil yang dikembalikan sebagai raise). Sentinel error (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Multiple return** -> array atau `Data.define` kecil, kecuali nilai kedua adalah error.
- **Zero value**: `int` yang tidak diisi bernilai `0`, `string` bernilai `""`, slice nil di-marshal
  menjadi JSON `null` sedangkan slice kosong di-marshal menjadi `[]`. Cocokkan JSON yang terekam
  secara persis.
- **Struct** -> `Data.define` / `Struct`; tag JSON (`json:"user_id,omitempty"`) menentukan key dan
  apakah zero value dibuang: port `omitempty` dengan `compact`/pemeriksaan eksplisit.
- **Map**: urutan iterasi di Go acak; recorder menunjukkan urutan yang sudah diurutkan atau yang
  berubah-ubah. Urutkan sebelum output di mana pun output aplikasi asli berasal dari map.
- **Goroutine/channel** -> kode berurutan, atau Active Job jika dulunya pekerjaan background.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` menulis
  `msg + "\n"` sebagai text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord pada tabel yang sama.

## Jebakan

- **Tipe integer**: `int32`/`int64`/`uint8` bisa overflow dan wrap; Ruby tidak pernah. Port wrap
  hanya jika ada case terekam yang mencapainya. Pembagian integer memotong ke arah nol
  (`-7 / 2 == -3`): Ruby membulatkan ke bawah; gunakan `.fdiv(b).truncate`. `%` mengikuti tanda yang
  dibagi: `remainder`.
- **Pembulatan**: `math.Round(-2.5) == -3` (setengah menjauhi nol) seperti `round` di Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **String adalah byte**: `len(s)` menghitung byte, `s[i]` adalah byte, `for i, r := range s`
  menelusuri rune. `length` di Ruby menghitung karakter: gunakan `bytesize` / `byteslice` jika
  aplikasi asli memakai byte.
- **`strings.Title`, `strings.ToUpper`** sadar Unicode seperti `upcase` di Ruby; `strings.Fields`
  -> `split` (tanpa argumen).
- **Float di JSON**: Go menulis `1` untuk float64 bernilai 1.0; rekaman menampilkannya sebagai int.
- **time.Time** di-marshal sebagai RFC 3339 dengan nanodetik: `iso8601(9)` lalu buang nol di
  belakang seperti Go.
