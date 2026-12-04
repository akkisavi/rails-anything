---
title: "Lift we geçiş"
description: "Hiç zat asyl programma gaýdyp gelmänsoň proksini aýryň we geçiň."
---

# Lift we geçiş

Asyl programma gaýdyş paýy 0 bolup, ähli unit'ler `gate`-den geçende:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Netijede arassa Rails programmasy galýar.

## Lift-den soň

Rails programmasy indi asyl gurluşy gaýtalamaly däl. Ondan soň gurluşy täzeden üýtgedip bolýar (RESTful resurslar, concern'ler, form object'ler, asyl programmanyň polling eden ýerlerinde Turbo Streams): her gezek bir üýtgeşme we ondan soň üstünlikli replay bilen.

## Geçiş

Geçiş wagtyny siz kesgitleýärsiňiz. Asyl programma henizem ösdürilýän wagty CI-de `app replay`, `bin/rails test` we `drift` işlemegini dowam etdiriň. Diňe siziň edip biljek ädimleriňiz üçin (DNS, syrlar, production deploy, asyl programmany ulanyşdan aýyrmak) agent `rails/port/cutover.sh` ýazýar: interaktiw skript her gezek bir ädimi görkezýär we her birinde yza dolanmagyň ýoluny hödürleýär.
