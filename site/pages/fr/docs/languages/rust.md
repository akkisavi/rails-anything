---
title: "De Rust vers Ruby"
description: "Comment les constructions Rust se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Rust vers Ruby

Recorder : l'adaptateur Rust polyglotte (rustc + un driver généré). Les fonctions publiques peuvent
être enregistrées. `analyze` trouve les routes Axum et Actix.

## Constructions

- **`Result<T, E>`** : `Err(e)` équivaut à un raise. Faites correspondre les variantes de l'enum
  d'erreur à des classes d'erreur Ruby (`class ParseError < StandardError`) ou à `ArgumentError`
  pour une entrée invalide. `panic!`/`unwrap` sur `None` -> ne levez d'exception que là où un cas
  enregistré le montre.
- **`Option<T>`** -> `nil` ; `unwrap_or(d)` -> `|| d` (ou un test explicite sur nil quand false est
  une valeur valide) ; `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` ou classes ; traits -> modules (duck typing) ; enums avec
  données -> un `Data.define` par variante + `case ... in`.
- **Itérateurs** : `iter().filter().map().collect::<Vec<_>>()` -> `select.map` ; `fold` -> `reduce` ;
  `zip`, `enumerate` -> `zip`, `each_with_index` ; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix** : `Json(x)` avec `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created` ; extracteurs (`Path`, `Query`, `Json`) -> `params`.
- **serde** : `#[serde(rename_all = "camelCase")]` et `skip_serializing_if` déterminent les clés
  JSON.

## Pièges

- **Les types entiers** bouclent en build release (`wrapping_*` explicitement) et paniquent en
  debug : l'enregistrement montre lequel des deux. Ruby ne déborde jamais. `/` tronque vers zéro
  (Ruby arrondit vers le bas) ; `%` prend le signe du dividende (`remainder`) ; `rem_euclid` -> `%`
  pour les diviseurs positifs.
- **Arrondi** : `f64::round` arrondit la moitié en s'éloignant de zéro, comme Ruby ;
  `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` arrondit la moitié vers le pair
  sur la valeur binaire.
- **Chaînes** : `len()` compte les octets (`bytesize`) ; `chars().count()` compte les points de code
  (`length`). Découper selon des offsets en octets panique s'ils ne tombent pas sur une frontière de
  caractère.
- **HashMap** : l'ordre d'itération est aléatoire ; triez là où la sortie en provient. `BTreeMap`
  est trié.
- **Formatage des flottants** : `1.0_f64.to_string() == "1"` ; en Ruby, `1.0.to_s == "1.0"`.
