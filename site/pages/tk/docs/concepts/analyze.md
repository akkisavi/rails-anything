---
title: "Analyze"
description: "Migrasiýany meýilleşdiriň: route'lar, şablonlar, tolkunlardaky funksiýalar, baglanyşyklar we kararlar."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` diňe hasabat berýär. Bu adaty buýruk, şonuň üçin hasabat token sarp etmeýär. Ol şulary sanaýar:

- repository-den kesgitlenen dilleri we framework'leri;
- `start_here` unit'leri bilen [tolkunlar](/tk/docs/concepts/the-loop#tolkunlar) boýunça toparlanan route'lary, şablonlary we funksiýalary;
- her baglanyşygy we onuň Rails-däki ekwiwalentini; ekwiwalent ýok bolsa `rails: null`;
- her unit üçin `file:line` görnüşindäki töwekgelçilikleri;
- siziň bilen çözülmeli kararlary we her biri üçin maslahaty.

Rails-de ekwiwalenti bolmadyk baglanyşyk hiç haçan duýdurmazdan el bilen döredilmeýär: ony ilkinji çeşmeler boýunça öwreniň we belläň.
