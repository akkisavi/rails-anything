---
title: "De Go a Ruby"
description: "Cómo se traducen las construcciones de Go a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Go a Ruby

Recorder: el adaptador políglota de Go (un driver generado por función, `go build`). Frameworks:
`analyze` encuentra las rutas de net/http, Gin, Echo, Fiber y chi.

## Construcciones

- **Errores como valores**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (el recorder registra un error no nil devuelto como un raise). Errores centinela (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Múltiples valores de retorno** -> un array o un pequeño `Data.define`, salvo que el segundo
  valor sea el error.
- **Valores cero**: un `int` sin asignar es `0`, un `string` es `""`, y un slice nil se serializa
  como `null` en JSON mientras que un slice vacío se serializa como `[]`. Haz que coincida
  exactamente con el JSON grabado.
- **Structs** -> `Data.define` / `Struct`; las etiquetas JSON (`json:"user_id,omitempty"`) deciden
  las claves y si se omiten los valores cero: porta `omitempty` con `compact` o comprobaciones
  explícitas.
- **Maps**: en Go el orden de iteración es aleatorio; el recorder muestra un orden ordenado o con
  ruido. Ordena antes de la salida siempre que la salida del original viniera de un map.
- **Goroutines/channels** -> código secuencial, o Active Job cuando eran trabajo en segundo plano.
- **Handlers**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` escribe
  `msg + "\n"` como text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord sobre las mismas tablas.

## Trampas

- **Tipos enteros**: `int32`/`int64`/`uint8` desbordan y dan la vuelta; Ruby nunca lo hace. Porta
  ese desbordamiento solo donde un caso grabado llegue a él. La división entera trunca hacia cero
  (`-7 / 2 == -3`): Ruby redondea hacia abajo; usa `.fdiv(b).truncate`. `%` toma el signo del
  dividendo: `remainder`.
- **Redondeo**: `math.Round(-2.5) == -3` (la mitad alejándose de cero), como el `round` de Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Los strings son bytes**: `len(s)` cuenta bytes, `s[i]` es un byte y `for i, r := range s`
  recorre runas. El `length` de Ruby cuenta caracteres: usa `bytesize` / `byteslice` donde el
  original use bytes.
- **`strings.Title`, `strings.ToUpper`** tienen en cuenta Unicode, como el `upcase` de Ruby;
  `strings.Fields` -> `split` (sin argumento).
- **Floats en JSON**: Go escribe `1` para un float64 que vale 1.0; las grabaciones lo muestran como int.
- **time.Time** se serializa como RFC 3339 con nanosegundos: `iso8601(9)` y quita los ceros finales
  como hace Go.
