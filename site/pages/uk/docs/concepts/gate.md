---
title: "Gate"
description: "Готово означає, що gate пройдено."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Що перевіряє gate юніта

- юніт записано, і запис не змінювали (відредагований `cases.jsonl` не проходить);
- запис актуальний (оригінал змінився: запишіть знову);
- синтаксис Ruby коректний, а метод визначено;
- немає заглушок `NotImplementedError` / `TODO` і викликів дебагера;
- результати обчислюються: записані відповіді, вписані в код, не проходять;
- порт не довший за 3x рядків оригіналу плюс 50;
- кожен `raise` / `throw` в оригіналі досягається записаним кейсом (додайте його через
  `record --inputs`, коли gate його назве);
- тестів і перевірок ніколи не менше, ніж на останньому пройденому gate;
- rubocop не має зауважень;
- кожен записаний кейс збігається.

Кожна невдала перевірка містить `fix`: виконайте його першим.

## У CI

Вбудований GitHub Action запускає `gate` на кожному pull request: див. [CI](/uk/docs/reference/ci).
