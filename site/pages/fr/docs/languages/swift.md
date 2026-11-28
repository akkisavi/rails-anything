---
title: "De Swift vers Ruby"
description: "Comment les constructions Swift se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Swift vers Ruby

Recorder : l'adaptateur Swift polyglotte (swiftc + un driver généré). Les fonctions libres et les
méthodes statiques peuvent être enregistrées. Les routes Vapor sont vérifiées via app
record/replay.

## Constructions

- **`throws`** : `throw ValidationError.empty` -> `raise ValidationError, "empty"`, avec une classe
  Ruby correspondante par enum d'erreur, ou `ArgumentError` pour une simple entrée invalide.
- **Optionnels** : `String?` -> `nil` ; `if let`/`guard let` -> `return ... if x.nil?` ; `??` ->
  `.nil? ? d : x` ; déballage forcé `!` -> ne levez d'exception que là où un cas enregistré le montre.
- **Structs/enums** : types valeur -> `Data.define` ; enums avec valeurs associées -> un
  `Data.define` par cas + `case ... in` ; les clés `Codable` déterminent les noms JSON
  (`CodingKeys`).
- **Collections** : `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor** : `app.get("x", ":id") { req in ... }` -> route + action ; `req.parameters.get("id")` ->
  `params[:id]` ; `Abort(.notFound)` -> `head :not_found` avec le corps enregistré.

## Pièges

- **Le débordement d'entier provoque une trap** (crash) au lieu de boucler ; `&+` boucle. `/`
  tronque vers zéro (Ruby arrondit vers le bas) ; `%` prend le signe du dividende (`remainder`).
- **Arrondi** : `rounded()` arrondit la moitié en s'éloignant de zéro (`round` en Ruby) ;
  `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Chaînes** : `count` compte les clusters de graphèmes (un emoji avec une couleur de peau compte
  pour 1) ; en Ruby, `length` compte les points de code : utilisez `s.grapheme_clusters.length`.
  L'indexation utilise `String.Index`, pas des entiers.
- **Dictionary** : l'ordre est aléatoire ; triez là où la sortie en provient.
