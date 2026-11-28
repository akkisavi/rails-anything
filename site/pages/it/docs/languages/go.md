---
title: "Da Go a Ruby"
description: "Come i costrutti di Go si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Go a Ruby

Recorder: l'adapter poliglotta per Go (un driver generato per funzione, `go build`). Framework: le
route di net/http, Gin, Echo, Fiber e chi vengono trovate da `analyze`.

## Costrutti

- **Errori come valori**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (il recorder riporta un errore non nil restituito come un raise). Errori sentinella (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Valori di ritorno multipli** -> un array o un piccolo `Data.define`, a meno che il secondo
  valore sia l'errore.
- **Zero value**: un `int` non impostato è `0`, una `string` è `""`, una slice nil viene serializzata
  in JSON come `null` mentre una slice vuota diventa `[]`. Fai coincidere esattamente il JSON registrato.
- **Struct** -> `Data.define` / `Struct`; i tag JSON (`json:"user_id,omitempty"`) decidono le chiavi
  e se gli zero value vengono omessi: porta `omitempty` con `compact`/controlli espliciti.
- **Map**: in Go l'ordine di iterazione è casuale; il recorder mostra un ordine ordinato o rumoroso.
  Ordina prima dell'output ovunque l'output dell'originale venisse da una map.
- **Goroutine/channel** -> codice sequenziale, o Active Job quando erano lavoro in background.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` scrive
  `msg + "\n"` come text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord sulle stesse tabelle.

## Trappole

- **Tipi interi**: `int32`/`int64`/`uint8` vanno in overflow e fanno wrap-around; Ruby mai. Porta il
  wrap-around solo dove un caso registrato lo raggiunge. La divisione intera tronca verso zero
  (`-7 / 2 == -3`): Ruby arrotonda per difetto; usa `.fdiv(b).truncate`. `%` prende il segno del
  dividendo: `remainder`.
- **Arrotondamento**: `math.Round(-2.5) == -3` (metà lontano da zero) come `round` di Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Le stringhe sono byte**: `len(s)` conta i byte, `s[i]` è un byte, `for i, r := range s` scorre
  le rune. `length` di Ruby conta i caratteri: usa `bytesize` / `byteslice` dove l'originale usa i byte.
- **`strings.Title`, `strings.ToUpper`** gestiscono Unicode come `upcase` di Ruby; `strings.Fields`
  -> `split` (senza argomenti).
- **Float nel JSON**: Go scrive `1` per un float64 che vale 1.0; le registrazioni lo mostrano come int.
- **time.Time** viene serializzato come RFC 3339 con i nanosecondi: `iso8601(9)` e togli gli zeri
  finali come fa Go.
