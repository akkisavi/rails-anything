---
title: "Gate"
description: "Hazır o deməkdir ki, gate keçir."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Unit gate nəyi yoxlayır

- unit qeydə alınıb və qeyd toxunulmazdır (redaktə edilmiş `cases.jsonl` uğursuz olur);
- qeyd təzədir (orijinal dəyişib: yenidən qeydə alın);
- Ruby sintaksisi düzgündür və metod təyin olunub;
- `NotImplementedError` / `TODO` stub-ları və debugger çağırışları yoxdur;
- nəticələr hesablanır: koda yazılmış qeydə alınmış cavablar uğursuz olur;
- port orijinalın sətirlərinin ən çoxu 3 misli üstəgəl 50 sətirdir;
- orijinaldakı hər `raise` / `throw` qeydə alınmış hansısa halla əhatə olunur (gate onu
  göstərdikdə `record --inputs` ilə hal əlavə edin);
- testlər və assertion-lar heç vaxt son uğurlu gate-dəkindən az olmur;
- rubocop təmizdir;
- qeydə alınmış bütün hallar uyğundur.

Uğursuz hər yoxlamanın `fix` sahəsi var: əvvəlcə onu işə salın.

## CI-da

Paketə daxil olan GitHub Action hər pull request-də `gate` işə salır: bax: [CI](/az/docs/reference/ci).
