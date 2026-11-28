---
title: "De Go vers Ruby"
description: "Comment les constructions Go se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Go vers Ruby

Recorder : l'adaptateur Go polyglotte (un driver généré par fonction, `go build`). Frameworks :
`analyze` trouve les routes net/http, Gin, Echo, Fiber et chi.

## Constructions

- **Erreurs comme valeurs** : `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (le recorder signale une erreur non nil renvoyée comme un raise). Erreurs sentinelles (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Retours multiples** -> un tableau ou un petit `Data.define`, sauf si la seconde valeur est
  l'erreur.
- **Valeurs zéro** : un `int` non défini vaut `0`, un `string` vaut `""`, une slice nil est
  sérialisée en JSON `null` alors qu'une slice vide est sérialisée en `[]`. Reproduisez exactement le
  JSON enregistré.
- **Structs** -> `Data.define` / `Struct` ; les tags JSON (`json:"user_id,omitempty"`) déterminent
  les clés et si les valeurs zéro sont omises : portez `omitempty` avec `compact` ou des tests
  explicites.
- **Maps** : l'ordre d'itération est aléatoire en Go ; le recorder montre un ordre trié ou
  instable. Triez avant la sortie partout où la sortie de l'original venait d'une map.
- **Goroutines/channels** -> code séquentiel, ou Active Job quand il s'agissait de travail en
  arrière-plan.
- **Handlers** : `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` écrit
  `msg + "\n"` en text/plain : `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord sur les mêmes tables.

## Pièges

- **Types entiers** : `int32`/`int64`/`uint8` débordent et bouclent ; Ruby jamais. Ne portez ce
  bouclage que là où un cas enregistré l'atteint. La division entière tronque vers zéro
  (`-7 / 2 == -3`) : Ruby arrondit vers le bas ; utilisez `.fdiv(b).truncate`. `%` prend le signe du
  dividende : `remainder`.
- **Arrondi** : `math.Round(-2.5) == -3` (moitié en s'éloignant de zéro), comme `round` en Ruby.
  `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Les chaînes sont des octets** : `len(s)` compte les octets, `s[i]` est un octet,
  `for i, r := range s` parcourt les runes. En Ruby, `length` compte les caractères : utilisez
  `bytesize` / `byteslice` là où l'original travaille sur des octets.
- **`strings.Title`, `strings.ToUpper`** gèrent Unicode, comme `upcase` en Ruby ; `strings.Fields`
  -> `split` (sans argument).
- **Flottants en JSON** : Go écrit `1` pour un float64 valant 1.0 ; les enregistrements l'affichent
  comme un entier.
- **time.Time** est sérialisé en RFC 3339 avec les nanosecondes : `iso8601(9)`, en supprimant les
  zéros finaux comme Go.
