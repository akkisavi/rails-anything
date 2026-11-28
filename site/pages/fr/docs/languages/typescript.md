---
title: "De TypeScript et JavaScript vers Ruby"
description: "Comment les constructions TypeScript et JavaScript se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De TypeScript et JavaScript vers Ruby

Recorder : l'adaptateur Node (les modules sont importés ; TypeScript est d'abord transpilé).
Frameworks : `analyze` trouve les routes Express, Fastify, Koa et NestJS ; les pages
React/Vue/Angular/Svelte/Next.js deviennent des vues ERB (lisez frontend.md).

## Constructions

- **Erreurs** : `throw new Error(m)` -> `raise m` (RuntimeError) ; `TypeError` -> `TypeError` ;
  `RangeError` -> `RangeError` (ou ArgumentError) ; une classe personnalisée `class X extends Error` ->
  `class X < StandardError`. Une promesse rejetée équivaut à un raise.
- **null / undefined** -> `nil`. Une clé d'objet contenant `undefined` disparaît de `JSON.stringify` ;
  les valeurs `nil` restent `null` dans le `render json:` de Rails. Utilisez `compact` là où
  l'original comptait sur la disparition des clés undefined.
- **Nombres** : un seul type `number`. Les résultats entiers reviennent sous forme d'entiers dans les
  enregistrements ; les résultats fractionnaires sous forme de flottants. `Number.isInteger(5.0)` vaut
  true. Renvoyez un `Integer` là où l'enregistrement montre des entiers.
- **Valeurs truthy** : `0`, `""`, `NaN`, `null`, `undefined` sont faux en JS ; seuls `nil`/`false`
  le sont en Ruby. `x || default` -> `x.presence || default` pour les chaînes, des tests explicites
  sur zéro pour les nombres. `??` -> `x.nil? ? default : x`.
- **Tableaux** : `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  `arr.sort()` sans comparateur trie **comme des chaînes** (`[10, 9, 1].sort() == [1, 10, 9]`) :
  portez-le en `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Objets** : ils conservent l'ordre d'insertion, sauf pour les clés qui ressemblent à des entiers,
  que JS place en premier par ordre croissant. Le spread `{...a, ...b}` -> `a.merge(b)`. Le chaînage
  optionnel `a?.b` -> `a&.dig(:b)` / `&.`.
- **Chaînes** : `length` et les index comptent des unités de code UTF-16 : un emoji compte pour 2.
  Ruby compte des points de code. Là où des emojis ou des caractères astraux atteignent une longueur,
  une découpe ou un index, les cas enregistrés le montreront ; utilisez
  `s.encode("UTF-16LE").bytesize / 2` pour obtenir la même longueur. `substring` inverse les
  arguments donnés dans le désordre ; `slice` accepte les valeurs négatives. `toUpperCase` ne dépend
  pas de la locale, comme `upcase`.
- **Express** : `req.params` / `req.query` / `req.body` -> `params` ; `res.status(201).json(x)` ->
  `render json: x, status: :created` ; `res.redirect(path)` -> `redirect_to path` (302 dans les deux
  cas) ; middleware -> `before_action` / middleware Rack ; `express.static` -> `public/`.
- **Async** : les chaînes d'`await` deviennent de simples appels séquentiels ; `Promise.all` sur des
  I/O -> séquentiel, ou des threads uniquement si un ADR indique que la latence compte.
- **Mongoose / Prisma / Sequelize / TypeORM** -> modèles ActiveRecord ; les documents Mongo
  nécessitent une décision de schéma (ADR) ou la gem mongoid.

## Pièges

- **Arrondi** : `Math.round(-2.5) == -2` (moitié vers +infini) ; en Ruby, `-2.5.round == -3`.
  Utilisez `(x + 0.5).floor`. `toFixed(2)` arrondit la valeur binaire : `(1.005).toFixed(2) == "1.00"` ;
  en Ruby, `format("%.2f", 1.005) == "1.00"` aussi, mais `1.005.round(2) == 1.01` : utilisez
  `format`.
- **Division entière** : `7 / 2 == 3.5` ; `Math.floor(7 / 2)` arrondit vers le bas, `Math.trunc`
  tronque (les nombres négatifs diffèrent). `%` prend le signe du dividende (`-7 % 2 == -1`) ; Ruby
  prend celui du diviseur (`1`) : utilisez `remainder`.
- **Regex** : sans le flag `u`, `\w` est ASCII (comme en Ruby). `/g` avec `.test()` conserve l'état
  `lastIndex` d'un appel à l'autre : ne portez le bug que s'il est enregistré.
- **Dates** : dans `new Date(y, m, d)`, les mois commencent à 0 ; `Date.parse` sur une chaîne
  contenant seulement une date renvoie de l'UTC.
- **parseInt("12px") == 12** ; en Ruby, `Integer("12px")` lève une exception : utilisez
  `"12px".to_i` (mais `to_i` renvoie 0 là où `parseInt` renvoie `NaN`).
- **Coercition de `==`** (`"1" == 1`) : portez la coercition explicitement là où un cas enregistré
  en dépend.
