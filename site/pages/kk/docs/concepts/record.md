---
title: "Record"
description: "Түпнұсқа функция не қайтаратынын, қандай қате тастайтынын және не басып шығаратынын жазыңыз."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` түпнұсқаны жасалған және берілген кірістермен іске қосып, әр шақырудың қайтарғанын, тастаған қатесін және басып шығарғанын `rails/port/cases/*.jsonl` ішінде сақтайды. Бұл жағдайлар — көшірме сәйкес келуі тиіс спецификация.

## Тесттеріңіз жағдайларға айналады

`--from-tests -- <test command>` түпнұсқаның өз тесттерін функцияға бақылау коды енгізілген күйде іске қосады (Python, TypeScript, JavaScript), ал әр бөлек шақыру жасалған жағдайлардың қасына қосылады (тек солар үшін `--no-generate`). Бастапқы файл кейін, соның ішінде бағдарлама тоқтап қалса да, байтқа дейін қалпына келтіріледі.

## Сағат

Функция сағатты оқығанда (`datetime.now`, `Date.now`, `time.time`, `date.today`) `--pin-clock` арқылы жазыңыз. Сонда түпнұсқа 2026-01-01T00:00:00Z уақытын көреді, ал `diff` көшірмені `Time.now`, `Date.today` және `DateTime.now` сол мезетке бекітілген күйде іске қосады.

Кездейсоқ сандар тілдер арасында сәйкес келе алмайды: кездейсоқ мәнді аргумент етіңіз (немесе генератор енгізіңіз).
