---
title: "Gate"
description: "Bitti demek, gate'in geçmesi demektir."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Bir birim gate'i neleri kontrol eder

- birim kaydedilmiştir ve kayda dokunulmamıştır (düzenlenmiş bir `cases.jsonl` başarısız olur);
- kayıt günceldir (orijinal değiştiyse tekrar kaydet);
- Ruby sözdizimi geçerlidir ve metot tanımlıdır;
- `NotImplementedError` / `TODO` stub'ları ve debugger çağrıları yoktur;
- sonuçlar hesaplanır: koda yazılmış kayıtlı yanıtlar başarısız olur;
- port en fazla orijinalin satır sayısının 3 katı artı 50 satırdır;
- orijinaldeki her `raise` / `throw` satırına kaydedilmiş bir vaka ulaşır (gate bunu belirttiğinde
  `record --inputs` ile bir vaka ekle);
- test ve assertion sayısı, son geçen gate'tekinden asla az değildir;
- rubocop temizdir;
- kaydedilen her vaka eşleşir.

Başarısız her kontrol bir `fix` içerir: önce onu çalıştır.

## CI'da

Paketle gelen GitHub Action, her pull request'te `gate` çalıştırır: bkz.
[CI](/tr/docs/reference/ci).
