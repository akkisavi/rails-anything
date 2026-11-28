---
title: "Von TypeScript und JavaScript nach Ruby"
description: "Wie TypeScript- und JavaScript-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von TypeScript und JavaScript nach Ruby

Recorder: der Node-Adapter (Module werden importiert; TypeScript wird vorher transpiliert).
Frameworks: Routen von Express, Fastify, Koa und NestJS findet `analyze`; Seiten aus
React/Vue/Angular/Svelte/Next.js werden zu ERB-Views (siehe frontend.md).

## Konstrukte

- **Fehler**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (oder ArgumentError); eigene `class X extends Error` ->
  `class X < StandardError`. Ein rejected Promise entspricht einem raise.
- **null / undefined** -> `nil`. Ein Objekt-Key mit dem Wert `undefined` verschwindet bei
  `JSON.stringify`; `nil`-Werte bleiben in Rails' `render json:` als `null` erhalten. Nutze
  `compact`, wo sich das Original darauf verlassen hat, dass undefined-Keys verschwinden.
- **Zahlen**: ein einziger `number`-Typ. Ganzzahlige Ergebnisse kommen in Aufzeichnungen als Ints
  zurück, gebrochene als Floats. `Number.isInteger(5.0)` ist true. Gib `Integer` zurück, wo die
  Aufzeichnung Ints zeigt.
- **Truthiness**: `0`, `""`, `NaN`, `null`, `undefined` sind in JS false; in Ruby nur
  `nil`/`false`. `x || default` -> `x.presence || default` für Strings, explizite Prüfung auf null
  für Zahlen. `??` -> `x.nil? ? default : x`.
- **Arrays**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` ohne Comparator sortiert **als Strings** (`[10, 9, 1].sort() == [1, 10, 9]`):
  portiere das als `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Objekte** behalten die Einfügereihenfolge, außer bei ganzzahlähnlichen Keys, die JS aufsteigend
  an den Anfang stellt. Spread `{...a, ...b}` -> `a.merge(b)`. Optional Chaining `a?.b` ->
  `a&.dig(:b)` / `&.`.
- **Strings**: `length` und Indizes zählen UTF-16-Code-Units: Ein Emoji zählt 2. Ruby zählt
  Codepoints. Wo Emojis oder astrale Zeichen in eine Länge, einen Slice oder einen Index eingehen,
  zeigen es die aufgezeichneten Fälle; nutze `s.encode("UTF-16LE").bytesize / 2` für gleiche
  Längen. `substring` vertauscht umgekehrte Argumente; `slice` akzeptiert negative Werte.
  `toUpperCase` ist wie `upcase` locale-unabhängig.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (in beiden 302);
  Middleware -> `before_action` / Rack-Middleware; `express.static` -> `public/`.
- **Async**: `await`-Ketten werden zu einfachen sequenziellen Aufrufen; `Promise.all` über I/O ->
  sequenziell, oder Threads nur, wenn ein ADR sagt, dass die Latenz wichtig ist.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord-Models; Mongo-Dokumente brauchen
  eine Schema-Entscheidung (ADR) oder das mongoid-Gem.

## Fallstricke

- **Runden**: `Math.round(-2.5) == -2` (Hälfte Richtung +unendlich); in Ruby `-2.5.round == -3`.
  Nutze `(x + 0.5).floor`. `toFixed(2)` rundet den Binärwert: `(1.005).toFixed(2) == "1.00"`; in
  Ruby ist `format("%.2f", 1.005) == "1.00"` ebenfalls, aber `1.005.round(2) == 1.01`: nutze
  `format`.
- **Ganzzahldivision**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` rundet ab, `Math.trunc` schneidet ab
  (bei negativen Zahlen unterschiedlich). `%` übernimmt das Vorzeichen des Dividenden
  (`-7 % 2 == -1`); Ruby das des Divisors (`1`): nutze `remainder`.
- **Regex**: Ohne `u`-Flag ist `\w` ASCII (wie in Ruby). `/g` mit `.test()` behält den
  `lastIndex`-State zwischen Aufrufen: Portiere den Bug nur, wenn er aufgezeichnet ist.
- **Datumswerte**: Bei `new Date(y, m, d)` beginnen die Monate bei 0; `Date.parse` eines reinen
  Datumsstrings ist UTC.
- **parseInt("12px") == 12**; in Ruby wirft `Integer("12px")` eine Exception: nutze
  `"12px".to_i` (aber `to_i` gibt 0 zurück, wo `parseInt` `NaN` liefert).
- **`==`-Coercion** (`"1" == 1`): Portiere die Coercion explizit, wo ein aufgezeichneter Fall
  davon abhängt.
