---
title: "De Go para Ruby"
description: "Como as construções de Go se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Go para Ruby

Recorder: o adapter poliglota de Go (um driver gerado por função, `go build`). Frameworks:
as rotas de net/http, Gin, Echo, Fiber e chi são encontradas pelo `analyze`.

## Construções

- **Erros como valores**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (o recorder reporta um erro não nil retornado como um raise). Erros sentinela (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Múltiplos retornos** -> um array ou um pequeno `Data.define`, a menos que o segundo valor seja o erro.
- **Zero values**: um `int` não definido é `0`, uma `string` é `""`, um slice nil vira `null` em JSON,
  enquanto um slice vazio vira `[]`. Reproduza o JSON gravado exatamente.
- **Structs** -> `Data.define` / `Struct`; as tags JSON (`json:"user_id,omitempty"`) decidem as chaves
  e se os zero values são descartados: porte `omitempty` com `compact`/verificações explícitas.
- **Maps**: a ordem de iteração é aleatória em Go; o recorder mostra uma ordem ordenada ou ruidosa.
  Ordene antes da saída sempre que a saída do original vier de um map.
- **Goroutines/channels** -> código sequencial, ou Active Job quando eram trabalho em segundo plano.
- **Handlers**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` escreve
  `msg + "\n"` como text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord sobre as mesmas tabelas.

## Armadilhas

- **Tipos inteiros**: `int32`/`int64`/`uint8` estouram e dão a volta; o Ruby nunca faz isso. Porte a
  volta só onde um caso gravado chegar a ela. A divisão inteira trunca em direção a zero
  (`-7 / 2 == -3`): o Ruby arredonda para baixo; use `.fdiv(b).truncate`. `%` segue o sinal do
  dividendo: `remainder`.
- **Arredondamento**: `math.Round(-2.5) == -3` (metade para longe do zero), como o `round` do Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Strings são bytes**: `len(s)` conta bytes, `s[i]` é um byte, `for i, r := range s` percorre runes.
  O `length` do Ruby conta caracteres: use `bytesize` / `byteslice` onde o original usa bytes.
- **`strings.Title`, `strings.ToUpper`** reconhecem Unicode, como o `upcase` do Ruby; `strings.Fields`
  -> `split` (sem argumento).
- **Floats em JSON**: o Go escreve `1` para um float64 com valor 1.0; as gravações o mostram como int.
- **time.Time** é serializado como RFC 3339 com nanossegundos: `iso8601(9)` e remova os zeros finais
  como o Go faz.
