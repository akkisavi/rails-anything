---
title: "De Python vers Ruby"
description: "Comment les constructions Python se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Python vers Ruby

Recorder : l'adaptateur Python (les fonctions sont importées puis appelées ; le code de premier
niveau s'exécute). Frameworks : `analyze` trouve les routes Flask, FastAPI et Django.

## Constructions

- **Erreurs** : `raise ValueError(...)` -> `raise ArgumentError, "..."` ; `KeyError` -> `KeyError` ;
  `IndexError` -> `IndexError` ; `TypeError` -> `TypeError` ; les classes d'exception propres à
  l'application -> `class Name < StandardError` avec le même nom.
- **None** -> `nil` ; les paramètres `Optional[T]` valent `nil` par défaut. `x or default` se
  comporte de la même façon uniquement si `x` n'est jamais `0`, `""`, `[]` ou `{}` : Python les
  considère comme faux, Ruby non. Utilisez `x.presence || default` ou des tests explicites.
- **Valeurs truthy** : `if items:` -> `if items.any?` (ou `unless items.empty?`) ; `if s:` ->
  `unless s.empty?` ; `if n:` -> `unless n.zero?`.
- **Compréhensions** -> `map` / `select` / `filter_map` / `each_with_object` ; `dict(zip(a, b))` ->
  `a.zip(b).to_h` ; `enumerate` -> `each_with_index` ; `sorted(x, key=f)` -> `sort_by` (stable dans
  les deux cas) ; `sum` -> `sum`.
- **Chaînes** : `len`, le slicing et les index comptent des points de code, comme
  `String#length`/`[]` en Ruby ; `s[a:b]` -> `s[a...b]` ; `s[-1]` fonctionne pareil ; f-strings ->
  interpolation ; `str.split()` sans argument -> `split` (les deux fusionnent les espaces), mais
  `split(" ")` diffère : Python conserve les chaînes vides, alors que `split(" ")` en Ruby se
  comporte comme awk ; utilisez `split(/ /, -1)`.
- **Dicts** : ils conservent l'ordre d'insertion, comme les hashes Ruby. Les clés de type chaîne
  restent des chaînes (`"name"`), pas des symboles, quand elles arrivent dans le JSON.
- **Classes** : dataclasses -> `Struct` / `Data.define` ou classes simples ; `@property` ->
  méthodes de lecture ; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask** : vues -> actions de contrôleur ; `request.args` -> `params` ; `jsonify(x)` ->
  `render json: x` ; `abort(404)` -> `head :not_found` (ou le corps d'erreur de l'original) ;
  ORM Django -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Pièges

- **Arrondi** : `round(2.5) == 2` (moitié vers le pair). En Ruby, `2.5.round == 3`. Utilisez
  `round(half: :even)`. `round(x, 2)` arrondit aussi la moitié vers le pair sur la valeur binaire :
  `round(2.675, 2) == 2.67`.
- **Division** : `/` renvoie toujours un flottant (`7 / 2 == 3.5`, `4 / 2 == 2.0`) ; en Ruby,
  `7 / 2 == 3`. Utilisez `fdiv` ou `/ 2.0`. `//` arrondit vers le bas : `-7 // 2 == -4`, comme
  `-7 / 2` en Ruby.
- **Modulo** : il prend le signe du diviseur dans les deux langages (`-7 % 2 == 1`) : identique.
- **Entiers et flottants** : `diff` distingue `2` de `2.0` ; une fonction qui renvoie `x / 2`
  renvoie des flottants même pour un `x` pair.
- **Grands entiers** : ils ne débordent jamais, dans aucun des deux langages : identique.
- **`str.isalpha`/`isdigit`** gèrent Unicode ; `/[[:alpha:]]/` en Ruby aussi, mais pas `/[a-z]/`.
- **Regex** : en Python, `\w` et `\d` reconnaissent les lettres et chiffres Unicode ; en Ruby, ils
  sont limités à l'ASCII. Utilisez `\p{Word}` / `\p{Nd}` ou `[[:alnum:]_]` quand l'original traite
  du texte non ASCII. `re.match` ne s'ancre qu'au début (`\A` en Ruby) ; `re.fullmatch` ->
  `\A...\z`.
- **Trier des types mélangés** lève `TypeError` en Python ; Ruby lève `ArgumentError`.
- **Arguments par défaut mutables** (`def f(x=[])`) : ils partagent leur état entre les appels ; ne
  portez le bug que si un cas enregistré le montre.
- **Horloge et aléatoire** : figez-les (passez l'heure en argument), ou demandez à l'utilisateur
  s'il faut des jokers.
