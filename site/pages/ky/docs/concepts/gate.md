---
title: "Gate"
description: "Аяктады деген — gate өттү деген сөз."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Юниттин gate текшерүүлөрү

- юнит жазылган жана жазуу өзгөртүлгөн эмес (оңдолгон `cases.jsonl` өтпөйт);
- жазуу актуалдуу (түп нуска өзгөрсө, кайра жазыңыз);
- Ruby синтаксиси туура жана метод аныкталган;
- `NotImplementedError` / `TODO` stubтары жана дебаггер чакыруулары жок;
- жыйынтыктар эсептелет: кодго жазылган жооптор текшерүүдөн өтпөйт;
- порттун саптары түп нусканын саптарынан 3 эседен жана кошумча 50 саптан ашпайт;
- түп нускадагы ар бир `raise` / `throw` жазылган учур аркылуу иштетилет (gate көрсөткөндө
  `record --inputs` менен учур кошуңуз);
- тесттер жана текшерүүлөр акыркы өткөн gate учурундагыдан аз эмес;
- rubocop таза;
- жазылган ар бир учур дал келет.

Ар бир өтпөй калган текшерүүдө `fix` көрсөтүлөт: адегенде аны аткарыңыз.

## CI ичинде

Кошо берилген GitHub Action ар бир pull request үчүн `gate` иштетет: [CI](/ky/docs/reference/ci) караңыз.
