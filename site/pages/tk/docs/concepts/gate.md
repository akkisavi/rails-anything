---
title: "Gate"
description: "Tamamlandy diýmek gate-den geçdi diýmekdir."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Unit gate nämeleri barlaýar

- unit ýazga alnan we ýazgy üýtgedilmedik (`cases.jsonl` redaktirlenen bolsa barlag geçmeýär);
- ýazgy täze (asyl kod üýtgän bolsa, täzeden ýazga alyň);
- Ruby sintaksisi dogry we metod kesgitlenen;
- `NotImplementedError` / `TODO` stublary we debugger çagyrmalary ýok;
- netijeler hasaplanýar: ýazylan jogaplary koda salmak barlagdan geçmeýär;
- portuň setir sany asyl nusganyňkydan iň köp 3 esse we ýene 50 köp;
- asyl koddaky her `raise` / `throw` ýazylan bir ýagdaýda ýerine ýetýär (gate görkezende `record --inputs` bilen ýagdaý goşuň);
- testleriň we assertion'laryň sany soňky üstünlikli gate-däkiden az däl;
- rubocop arassa;
- ýazylan her ýagdaý gabat gelýär.

Geçmedik her barlagyň `fix` meýdany bar: ilki şony işlediň.

## CI-de

Goşulan GitHub Action her pull request-de `gate` işledýär: [CI](/tk/docs/reference/ci) sahypasyna serediň.
