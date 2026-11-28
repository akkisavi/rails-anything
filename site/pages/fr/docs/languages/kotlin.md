---
title: "De Kotlin vers Ruby"
description: "Comment les constructions Kotlin se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Kotlin vers Ruby

Recorder : l'adaptateur Kotlin polyglotte (kotlinc + le driver Java). Les fonctions de premier
niveau peuvent être enregistrées. `analyze` trouve les routes Ktor et Spring (Kotlin) ; lisez
java.md pour Spring.

## Constructions

- **Null safety** : `String?` -> peut être `nil` ; `?.` -> `&.` ; `?:` -> `||` (quand false n'est
  pas une valeur valide) ou `.nil? ? d : x` ; `!!` -> ne levez des erreurs de type `NoMethodError`
  que là où un cas enregistré le montre.
- **Erreurs** : `require(cond) { msg }` -> `raise ArgumentError, msg unless cond` ; `check()` ->
  `RuntimeError` (IllegalStateException) ; `error(msg)` -> `raise msg`.
- **Data classes** -> `Data.define` (égalité par valeur, `with` pour `copy`).
- **Sealed classes / `when`** -> un pattern matching `case ... in` ou un `case` sur la classe.
- **Collections** : `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` est immuable : utilisez `freeze` si une
  mutation serait un bug.
- **Ktor** : `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Pièges

- Mêmes pièges numériques qu'en Java : le débordement d'`Int` boucle, `/` tronque vers zéro, `%`
  prend le signe du dividende (`remainder`), `roundToInt()` arrondit la moitié vers +infini
  (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` compte des unités UTF-16 ; `substring` lève `StringIndexOutOfBoundsException`
  (-> `IndexError`) là où Ruby renvoie `nil`.
- `toInt()` sur une chaîne lève `NumberFormatException` (-> `ArgumentError`, comme `Integer(s)`) ;
  `toIntOrNull()` -> `Integer(s, exception: false)`.
