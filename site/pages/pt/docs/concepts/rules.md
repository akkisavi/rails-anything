---
title: "Regras"
description: "Comportamento que você corrigiu, mantido por todas as partes seguintes."
---

# Regras

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Quando você corrige como o port se comporta, o agente adiciona isso como regra na hora. Cada parte
seguinte lê as regras antes de escrever código, então o mesmo erro não acontece duas vezes. As regras
ficam em `rails/port/RULES.md`.
