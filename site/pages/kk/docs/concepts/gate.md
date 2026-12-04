---
title: "Gate"
description: "Дайын дегеніміз gate-тен өту."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Unit gate нені тексереді

- unit жазылған және жазба өзгертілмеген (өңделген `cases.jsonl` тексеруден өтпейді);
- жазба жаңа (түпнұсқа өзгерсе: қайта жазыңыз);
- Ruby синтаксисі дұрыс және әдіс анықталған;
- `NotImplementedError` / `TODO` stub-тары мен debugger шақырулары жоқ;
- нәтижелер есептеледі: кодқа жазылған жазба жауаптары тексеруден өтпейді;
- көшірменің жол саны түпнұсқаның үш еселенген жол санына қосылған 50 жолдан аспайды;
- түпнұсқадағы әр `raise` / `throw` жазылған жағдайда орындалады (gate көрсеткенде `record --inputs` арқылы жағдай қосыңыз);
- тесттер мен assertions саны соңғы сәтті gate-тегіден аз емес;
- rubocop таза;
- әр жазылған жағдай сәйкес келеді.

Әр сәтсіз тексеруде `fix` бар: алдымен соны іске қосыңыз.

## CI ішінде

Бірге берілген GitHub Action әр pull request-те `gate` іске қосады: [CI](/kk/docs/reference/ci) бөлімін қараңыз.
