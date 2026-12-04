---
title: "Lift і перехід"
description: "Приберіть проксі, щойно до оригіналу нічого не потрапляє, а потім переходьте."
---

# Lift і перехід

Коли частка fallback дорівнює 0 і кожен юніт проходить `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Залишається чистий Rails-застосунок.

## Після lift

Rails-застосунку більше не потрібно повторювати структуру оригіналу. Далі може йти етап
переформування (RESTful-ресурси, concerns, form objects, Turbo Streams там, де оригінал робив
polling), по одній зміні за раз, з успішним відтворенням після кожної.

## Перехід

Момент переходу (cut-over) визначаєте ви. Тримайте `app replay`, `bin/rails test` і `drift` в CI,
поки оригінал ще розробляється. Для кроків, які можете виконати лише ви (DNS, секрети, деплой у
продакшн, виведення оригіналу з експлуатації), агент пише `rails/port/cutover.sh`: інтерактивний
скрипт, який проводить через кроки по одному й на кожному кроці пропонує шлях назад.
