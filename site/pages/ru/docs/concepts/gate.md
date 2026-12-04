---
title: "Gate"
description: "Готово — значит gate пройден."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Что проверяет gate юнита

- юнит записан, и запись не тронута (отредактированный `cases.jsonl` не проходит);
- запись актуальна (оригинал изменился — запишите заново);
- синтаксис Ruby корректен, и метод определён;
- нет заглушек `NotImplementedError` / `TODO` и вызовов отладчика;
- результаты вычисляются: записанные ответы, вписанные в код, не проходят;
- порт не длиннее оригинала более чем в 3 раза плюс 50 строк;
- каждый `raise` / `throw` в оригинале достигается записанным кейсом (добавьте такой кейс через
  `record --inputs`, когда gate его укажет);
- тестов и проверок (assertions) не меньше, чем при последнем пройденном gate;
- rubocop не выдаёт замечаний;
- каждый записанный кейс совпадает.

Каждая проваленная проверка содержит `fix`: выполните его первым делом.

## В CI

Встроенный GitHub Action запускает `gate` на каждый pull request: см. [CI](/ru/docs/reference/ci).
