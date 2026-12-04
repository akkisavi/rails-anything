---
title: "Record"
description: "Запишите, что функция оригинала возвращает, выбрасывает и печатает."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` запускает оригинал на сгенерированных и заданных входных данных и сохраняет, что каждый вызов
возвращает, выбрасывает и печатает, в `rails/port/cases/*.jsonl`. Эти кейсы — спецификация, которой
должен соответствовать порт.

## Ваши тесты становятся кейсами

`--from-tests -- <test command>` запускает собственный набор тестов оригинала с инструментированной
функцией (Python, TypeScript, JavaScript), и каждый уникальный вызов становится кейсом рядом со
сгенерированными (`--no-generate`, чтобы оставить только их). После этого исходный файл
восстанавливается байт в байт, даже после падения.

## Часы

Если функция читает часы (`datetime.now`, `Date.now`, `time.time`, `date.today`), записывайте
с `--pin-clock`. Тогда оригинал видит 2026-01-01T00:00:00Z, а `diff` запускает порт с
`Time.now`, `Date.today` и `DateTime.now`, замороженными в тот же момент.

Случайные числа не могут совпасть между языками: вместо этого сделайте случайное значение аргументом
(или внедрите генератор).
