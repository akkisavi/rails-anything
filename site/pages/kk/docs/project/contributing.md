---
title: "Үлес қосу"
description: "Rails Anything жобасына қалай үлес қосуға болады."
---

# Үлес қосу

[GitHub](https://github.com/akkisavi/rails-anything) арқылы мәселелер мен pull request жіберуге болады.

Pull request ашпас бұрын:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Нәтижелерді ешқашан қолдан жасамаңыз.** Жоқ мүмкіндіктер үшін кодқа бекітілген сандарды немесе UI көрсетпеңіз; аяқталмаған жұмыстарды «жоспарланған» деп белгілеңіз.
- Gate семантикасын өзгерту үшін тест және `docs/decisions.md` файлына жазба қажет.
- Тіл қосу үшін recorder, тізілімдегі жазба және тесттер қажет: репозиторийдегі `docs/ADDING_A_LANGUAGE.md` файлын қараңыз.
