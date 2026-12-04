---
title: "Gate"
description: "Әзер дигән сүз gate узган дигәнне аңлата."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Unit gate нәрсә тикшерә

- unit язылган һәм язма үзгәртелмәгән (үзгәртелгән `cases.jsonl` тикшерүдән үтми);
- язма яңа (оригинал үзгәрсә: яңадан яздырыгыз);
- Ruby синтаксисы дөрес һәм метод билгеләнгән;
- `NotImplementedError` / `TODO` stub-лары һәм debugger чакырулары юк;
- нәтиҗәләр исәпләнә: кодка язылган җаваплар тикшерүдән үтми;
- күчермәнең юл саны оригинал юлларының өч тапкырына 50 өстәгәннән артмый;
- оригиналдагы һәр `raise` / `throw` язылган очракта башкарыла (gate күрсәткәч `record --inputs` белән очрак өстәгез);
- тестлар һәм assertions саны соңгы уңышлы gate вакытындагыдан ким түгел;
- rubocop чиста;
- һәр язылган очрак туры килә.

Һәр уңышсыз тикшерүдә `fix` бар: башта шуны эшләтегез.

## CI эчендә

Бергә бирелгән GitHub Action һәр pull request-та `gate` эшләтә: [CI](/tt/docs/reference/ci) бүлеген карагыз.
