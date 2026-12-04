---
title: "Analyze"
description: "Bir migration'ı planla: route'lar, template'ler, dalgalar halinde fonksiyonlar, bağımlılıklar ve kararlar."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` yalnızca rapor verir. Sıradan bir komut olduğu için rapor hiç token harcamaz.
Şunları listeler:

- repodan algılanan diller ve framework'ler;
- `start_here` birimleriyle birlikte, [dalgalar](/tr/docs/concepts/the-loop#dalgalar) halinde gruplanmış
  route'lar, template'ler ve fonksiyonlar;
- her bağımlılık ve Rails karşılığı; karşılığı olmayanlarda `rails: null`;
- birim başına riskler, `file:line` konumlarıyla;
- seninle netleştirilecek kararlar, her biri bir öneriyle.

Rails karşılığı olmayan bir bağımlılık asla sessizce elle yazılmaz: birincil kaynaklardan
araştırılır ve işaretlenir.
