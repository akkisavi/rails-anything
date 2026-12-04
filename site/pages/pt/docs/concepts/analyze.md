---
title: "Analyze"
description: "Planeje uma migração: rotas, templates, funções em ondas, dependências e decisões."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

O `analyze` apenas gera um relatório. É um comando comum, então o relatório não gasta tokens. Ele lista:

- as linguagens e frameworks detectados no repositório;
- rotas, templates e funções, agrupados em [ondas](/pt/docs/concepts/the-loop#ondas), com as
  unidades `start_here`;
- cada dependência com seu equivalente em Rails, e `rails: null` onde não houver nenhum;
- os riscos de cada unidade, no seu `file:line`;
- as decisões a tomar com você, cada uma com uma recomendação.

Uma dependência sem equivalente em Rails nunca é reimplementada à mão em silêncio: pesquise-a em
fontes primárias e sinalize-a.
