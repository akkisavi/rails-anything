---
title: "Салым кошуу"
description: "Rails Anything долбооруна кантип салым кошуу керек."
---

# Салым кошуу

[GitHub'дагы](https://github.com/akkisavi/rails-anything) issue жана pull request'тер кабыл алынат.

Pull request ачардан мурда:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Жыйынтыктарды эч качан жасалмалабаңыз.** Жок функциялар үчүн катуу коддолгон сандар же интерфейс болбосун; бүтө элек нерселерди «пландалган» деп белгилеңиз.
- Gate семантикасын өзгөртүү үчүн spec жана `docs/decisions.md` файлына жазуу керек.
- Тил кошуу үчүн жазгыч, реестрдеги жазуу жана spec'тер керек: репозиторийдеги `docs/ADDING_A_LANGUAGE.md` файлын караңыз.
