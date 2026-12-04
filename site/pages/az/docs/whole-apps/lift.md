---
title: "Lift və keçid"
description: "Heç nə orijinala yönləndirilmədikdə proksini silin, sonra keçid edin."
---

# Lift və keçid

Fallback payı 0 olduqda və hər unit `gate` yoxlamasından keçdikdə:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Nəticədə təmiz Rails tətbiqi qalır.

## Lift-dən sonra

Rails tətbiqi artıq orijinalın quruluşunu təkrarlamalı deyil. Sonra onu yenidən təşkil etmək olar (RESTful resurslar, concern-lər, form obyektləri, orijinalın polling etdiyi yerlərdə Turbo Streams): hər dəfə bir dəyişiklik edin və hər dəyişiklikdən sonra replay yoxlamasından keçin.

## Keçid

Keçidə siz qərar verirsiniz. Orijinalın inkişafı davam edərkən CI-da `app replay`, `bin/rails test` və `drift` işlədin. Yalnız sizin edə biləcəyiniz addımlar (DNS, sirlər, istehsal mühitinə deploy, orijinalın dayandırılması) üçün agent `rails/port/cutover.sh` yazır: bu interaktiv skript hər dəfə bir addımı göstərir və hər addımda geri qayıtmaq üsulunu təklif edir.
