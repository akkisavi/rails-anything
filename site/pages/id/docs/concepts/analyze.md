---
title: "Analyze"
description: "Rencanakan migrasi: route, template, fungsi dalam wave, dependency, dan keputusan."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` hanya membuat laporan. Ini perintah biasa, jadi laporannya tidak memakan token. Isinya:

- bahasa dan framework yang terdeteksi dari repository;
- route, template, dan fungsi, dikelompokkan dalam [wave](/id/docs/concepts/the-loop#wave), beserta
  unit `start_here`;
- setiap dependency beserta padanannya di Rails, dan `rails: null` jika tidak ada padanannya;
- risiko per unit, lengkap dengan `file:line`-nya;
- keputusan yang perlu disepakati dengan Anda, masing-masing dengan rekomendasi.

Dependency yang tidak punya padanan di Rails tidak pernah dibuat ulang secara diam-diam: teliti
dulu dari sumber primer, lalu tandai.
