---
title: "Record"
description: "Asyl funksiýanyň gaýtarýan bahasyny, çykarýan ýalňyşlygyny we çap edýän zadyny ýazga alyň."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` asyl funksiýany döredilen we berlen girişlerde işledýär hem-de her çagyrmanyň gaýtarýan bahasyny, çykarýan ýalňyşlygyny we çap edýän zadyny `rails/port/cases/*.jsonl` içine ýazýar. Bu ýagdaýlar portuň gabat gelmeli spec'idir.

## Testleriňiz ýagdaýlara öwrülýär

`--from-tests -- <test command>` funksiýa instrumentasiýa edilen ýagdaýda asyl test toplumyny işledýär (Python, TypeScript, JavaScript) we her aýratyn çagyrma döredilenleriň ýanynda ýagdaýa öwrülýär (diňe şolary almak üçin `--no-generate`). Çeşme faýly soň, hatda näsazlykdan soň hem, baýtdan-baýda dikeldilýär.

## Sagat

Funksiýa sagady okaýan bolsa (`datetime.now`, `Date.now`, `time.time`, `date.today`), `--pin-clock` bilen ýazga alyň. Şonda asyl programma 2026-01-01T00:00:00Z görýär, `diff` bolsa porty `Time.now`, `Date.today` we `DateTime.now` şol pursatda doňdurylan ýagdaýda işledýär.

Tötänleýin sanlar diller arasynda gabat gelip bilmeýär: onuň ýerine tötänleýin bahany argument ediň (ýa-da generator inject ediň).
