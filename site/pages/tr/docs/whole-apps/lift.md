---
title: "Lift ve geçiş"
description: "Hiçbir şey fallback yapmadığında proxy'yi kaldır, ardından geçişi yap."
---

# Lift ve geçiş

Fallback oranı 0 olduğunda ve her birim `gate`'ten geçtiğinde:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Geriye saf bir Rails uygulaması kalır.

## Lift'ten sonra

Rails uygulamasının artık orijinalin yapısını yansıtması gerekmez. Ardından bir yeniden
şekillendirme turu (RESTful resource'lar, concern'ler, form object'ler, orijinalin polling yaptığı
yerlerde Turbo Streams) gelebilir; her seferinde bir değişiklik ve her birinden sonra replay
geçecek şekilde.

## Geçiş

Geçişe sen karar verirsin. Orijinal hâlâ geliştirilirken `app replay`, `bin/rails test` ve
`drift` komutlarını CI'da çalıştırmaya devam et. Yalnızca senin yapabileceğin adımlar (DNS,
secret'lar, production deploy, orijinali emekliye ayırma) için agent `rails/port/cutover.sh`
dosyasını yazar: adımları birer birer yürüten ve her adımda geri dönüş yolunu sunan interaktif bir
script.
