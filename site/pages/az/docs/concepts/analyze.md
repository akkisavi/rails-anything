---
title: "Analyze"
description: "Miqrasiyanı planlayın: route-lar, şablonlar, dalğalar üzrə funksiyalar, asılılıqlar və qərarlar."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` yalnız hesabat verir. Bu adi əmrdir, ona görə hesabat heç bir token xərcləmir. O,
aşağıdakıları siyahıya alır:

- repozitoriyadan müəyyən edilmiş dillər və framework-lər;
- [dalğalar](/az/docs/concepts/the-loop#dal%C4%9Falar) üzrə qruplaşdırılmış route-lar, şablonlar və funksiyalar,
  `start_here` unit-ləri ilə birlikdə;
- hər asılılıq Rails ekvivalenti ilə, ekvivalent olmadıqda isə `rails: null`;
- hər unit üzrə risklər, `file:line` göstərilməklə;
- sizinlə həll ediləcək qərarlar, hər biri tövsiyə ilə.

Rails ekvivalenti olmayan asılılıq heç vaxt səssizcə əl ilə yazılmır: onu ilkin mənbələr əsasında
araşdırın və qeyd edin.
