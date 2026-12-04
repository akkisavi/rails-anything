---
title: "Record"
description: "Оригинал функциясе кайтарган кыйммәтне, хатаны һәм чыгарган текстны яздырыгыз."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` оригиналны ясалган һәм бирелгән керемнәрдә эшләтә, һәр чакыруның нәрсә кайтарганын, нинди хата чыгарганын һәм нәрсә бастырганын `rails/port/cases/*.jsonl` эчендә саклый. Бу очраклар — күчермә туры килергә тиешле спецификация.

## Тестларыгыз очракларга әйләнә

`--from-tests -- <test command>` оригиналның үз тестларын функциягә күзәтү коды өстәп эшләтә (Python, TypeScript, JavaScript), һәм һәр аерым чакыру ясалган очраклар янына өстәлә (алар гына кирәк булса `--no-generate`). Соңыннан, шул исәптән программа туктаса да, чыганак файлы байтка кадәр торгызыла.

## Сәгать

Функция сәгатьне укыса (`datetime.now`, `Date.now`, `time.time`, `date.today`), `--pin-clock` белән яздырыгыз. Оригинал 2026-01-01T00:00:00Z вакытын күрә, ә `diff` күчермәне `Time.now`, `Date.today` һәм `DateTime.now` шул ук мизгелгә беркетелгән килеш эшләтә.

Очраклы саннар телләр арасында туры килә алмый: очраклы кыйммәтне аргумент итеп бирегез (яки генератор кертегез).
