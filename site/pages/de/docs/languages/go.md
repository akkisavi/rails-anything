---
title: "Von Go nach Ruby"
description: "Wie Go-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Go nach Ruby

Recorder: der polyglotte Go-Adapter (ein generierter Treiber pro Funktion, `go build`).
Frameworks: Routen von net/http, Gin, Echo, Fiber und chi findet `analyze`.

## Konstrukte

- **Fehler als Werte**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (der Recorder meldet einen zurückgegebenen Fehler ungleich nil als raise). Sentinel-Errors
  (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise`
  (RuntimeError).
- **Mehrere Rückgabewerte** -> ein Array oder ein kleines `Data.define`, außer der zweite Wert ist
  der Fehler.
- **Zero Values**: Ein nicht gesetztes `int` ist `0`, ein `string` ist `""`, ein nil-Slice wird zu
  JSON `null`, ein leerer Slice dagegen zu `[]`. Bilde das aufgezeichnete JSON exakt nach.
- **Structs** -> `Data.define` / `Struct`; JSON-Tags (`json:"user_id,omitempty"`) bestimmen die
  Keys und ob Zero Values weggelassen werden: Portiere `omitempty` mit `compact`/expliziten
  Prüfungen.
- **Maps**: Die Iterationsreihenfolge ist in Go zufällig; der Recorder zeigt eine sortierte oder
  verrauschte Reihenfolge. Sortiere vor der Ausgabe überall dort, wo die Ausgabe des Originals aus
  einer Map kam.
- **Goroutines/Channels** -> sequenzieller Code, oder Active Job, wenn es Hintergrundarbeit war.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)`
  schreibt `msg + "\n"` als text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord auf denselben Tabellen.

## Fallstricke

- **Integer-Typen**: `int32`/`int64`/`uint8` laufen über und wrappen; Ruby nie. Portiere den Wrap
  nur, wo ein aufgezeichneter Fall ihn erreicht. Ganzzahldivision schneidet Richtung null ab
  (`-7 / 2 == -3`): Ruby rundet ab; nutze `.fdiv(b).truncate`. `%` übernimmt das Vorzeichen des
  Dividenden: `remainder`.
- **Runden**: `math.Round(-2.5) == -3` (Hälfte weg von null) wie Rubys `round`.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Strings sind Bytes**: `len(s)` zählt Bytes, `s[i]` ist ein Byte, `for i, r := range s` läuft
  über Runes. Rubys `length` zählt Zeichen: Nutze `bytesize` / `byteslice`, wo das Original mit
  Bytes arbeitet.
- **`strings.Title`, `strings.ToUpper`** sind Unicode-fähig wie Rubys `upcase`; `strings.Fields`
  -> `split` (ohne Argument).
- **Floats in JSON**: Go schreibt `1` für ein float64 mit dem Wert 1.0; Aufzeichnungen zeigen es
  als Int.
- **time.Time** wird als RFC 3339 mit Nanosekunden serialisiert: `iso8601(9)` und nachgestellte
  Nullen wie Go abschneiden.
