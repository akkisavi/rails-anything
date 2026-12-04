---
title: "Өлеш кертү"
description: "Rails Anything проектына ничек өлеш кертергә."
---

# Өлеш кертү

[GitHub](https://github.com/akkisavi/rails-anything) аша issue һәм pull request җибәрә аласыз.

Pull request ачканчы:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Нәтиҗәләрне беркайчан уйлап чыгармагыз.** Булмаган мөмкинлекләр өчен кодка язылган саннар яки UI күрсәтмәгез; тәмамланмаган эшне «планлаштырыла» дип билгеләгез.
- Gate семантикасын үзгәртү өчен тест һәм `docs/decisions.md` файлына язма кирәк.
- Тел өстәү өчен recorder, реестр язмасы һәм тестлар кирәк: репозиторийдагы `docs/ADDING_A_LANGUAGE.md` файлын карагыз.
