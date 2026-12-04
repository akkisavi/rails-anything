---
title: "Record"
description: "Түп нускадагы функция кайтарган, чыгарган жана басып чыгарган нерселерди жазыңыз."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` түп нусканы түзүлгөн жана берилген киргизүүлөр менен иштетип, ар бир чакыруу кайтарган, чыгарган жана басып чыгарган нерселерди `rails/port/cases/*.jsonl` файлына сактайт. Бул учурлар — порт дал келиши керек болгон спецификация.

## Тесттериңиз учурларга айланат

`--from-tests -- <test command>` инструменттелген функция менен түп нусканын тесттерин иштетет (Python, TypeScript, JavaScript), жана ар бир айырмалуу чакыруу түзүлгөн учурлардын жанына кошулат (жалгыз алар үчүн `--no-generate`). Булак файлы андан кийин, анын ичинде кыйроодон кийин да, байт боюнча толук калыбына келтирилет.

## Саат

Функция саатты окуганда (`datetime.now`, `Date.now`, `time.time`, `date.today`) `--pin-clock` менен жазыңыз. Анда түп нуска 2026-01-01T00:00:00Z убактысын көрөт, ал эми `diff` портту ошол эле учурга тоңдурулган `Time.now`, `Date.today` жана `DateTime.now` менен иштетет.

Кокус сандар ар башка тилдерде дал келе албайт: анын ордуна кокус маанини аргумент катары бериңиз (же генераторду инъекциялаңыз).
