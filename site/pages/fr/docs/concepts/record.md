---
title: "Record"
description: "Enregistrez ce que la fonction originale renvoie, lève et affiche."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` exécute l'original sur des entrées générées et fournies, et sauvegarde ce que chaque appel
renvoie, lève et affiche dans `rails/port/cases/*.jsonl`. Ces cas constituent la spécification à
laquelle le portage doit correspondre.

## Vos tests deviennent des cas

`--from-tests -- <test command>` exécute la propre suite de tests de l'original avec la fonction
instrumentée (Python, TypeScript, JavaScript), et chaque appel distinct qu'elle effectue devient un
cas, à côté des cas générés (`--no-generate` pour ne garder que ceux-là). Le fichier source est
ensuite restauré octet par octet, y compris après un crash.

## L'horloge

Quand la fonction lit l'horloge (`datetime.now`, `Date.now`, `time.time`, `date.today`),
enregistrez avec `--pin-clock`. L'original voit alors 2026-01-01T00:00:00Z, et `diff` exécute le
portage avec `Time.now`, `Date.today` et `DateTime.now` figés au même instant.

Les nombres aléatoires ne peuvent pas correspondre d'un langage à l'autre : faites plutôt de la
valeur aléatoire un argument (ou injectez un générateur).
