---
title: "Lift жана өтүү"
description: "Кайра жөнөтүү калбай калганда проксини алып салып, андан соң өтүңүз."
---

# Lift жана өтүү

Кайра жөнөтүү көрсөткүчү 0 болуп, бардык юниттер `gate` өткөндө:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Натыйжада таза Rails тиркемеси калат.

## Liftтен кийин

Rails тиркемеси мындан ары түп нусканын түзүлүшүн кайталабаса болот. Андан соң түзүлүшүн өзгөртүү (RESTful ресурстар, concern'дер, форма объекттери, түп нуска polling колдонгон жерде Turbo Streams) ар бир өзгөрүүдөн кийин replay өтө тургандай бирден жасалышы мүмкүн.

## Өтүү

Өтүү убактысын сиз чечесиз. Түп нуска дагы эле өнүктүрүлүп жатса, CI ичинде `app replay`, `bin/rails test` жана `drift` иштеп турсун. Сиз гана жасай ала турган кадамдар үчүн (DNS, сырлар, production жайылтуу, түп нусканы өчүрүү) агент `rails/port/cutover.sh` түзөт: ал ар бир кадамды кезеги менен көрсөтүп, артка кайтуу жолун сунуштаган интерактивдүү скрипт.
