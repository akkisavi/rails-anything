---
title: "Lift және ауысу"
description: "Ештеңе түпнұсқаға бағытталмаған кезде проксиді алып тастаңыз, содан кейін ауысыңыз."
---

# Lift және ауысу

Fallback үлесі 0 болып, әр unit `gate` тексеруінен өткенде:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Нәтижесінде таза Rails қолданбасы қалады.

## Lift-тен кейін

Rails қолданбасы енді түпнұсқаның құрылымын қайталауға міндетті емес. Содан кейін құрылымын өзгертуге болады (RESTful ресурстар, concern, form объектілері, түпнұсқада polling қолданылған жерлерде Turbo Streams): әр жолы бір өзгеріс енгізіп, әр өзгерістен кейін replay тексеруінен өтіңіз.

## Ауысу

Ауысу туралы шешімді өзіңіз қабылдайсыз. Түпнұсқаны әзірлеу жалғасып жатқанда CI ішінде `app replay`, `bin/rails test` және `drift` іске қосулы болсын. Тек өзіңіз орындай алатын қадамдар үшін (DNS, құпиялар, production deploy, түпнұсқаны тоқтату) агент `rails/port/cutover.sh` жазады: бұл интерактивті скрипт бір уақытта бір қадамды көрсетіп, әр қадамда кері қайту жолын ұсынады.
