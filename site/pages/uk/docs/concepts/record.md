---
title: "Record"
description: "Запишіть, що функція оригіналу повертає, які винятки кидає і що виводить."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` запускає оригінал на згенерованих і заданих вхідних даних і зберігає, що кожен виклик
повертає, кидає і виводить, у `rails/port/cases/*.jsonl`. Ці кейси — специфікація, якій має
відповідати порт.

## Ваші тести стають кейсами

`--from-tests -- <test command>` запускає власний набір тестів оригіналу з інструментованою функцією
(Python, TypeScript, JavaScript), і кожен окремий виклик, який він робить, стає кейсом поруч зі
згенерованими (`--no-generate`, щоб лишити тільки їх). Після цього вихідний файл відновлюється байт
у байт, навіть після падіння.

## Годинник

Коли функція читає годинник (`datetime.now`, `Date.now`, `time.time`, `date.today`), записуйте
з `--pin-clock`. Тоді оригінал бачить 2026-01-01T00:00:00Z, а `diff` запускає порт із
`Time.now`, `Date.today` і `DateTime.now`, замороженими на тому самому моменті.

Випадкові числа не можуть збігатися між мовами: натомість зробіть випадкове значення аргументом (або
впровадьте генератор).
