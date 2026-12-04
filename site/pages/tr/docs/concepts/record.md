---
title: "Record"
description: "Orijinal fonksiyonun ne döndürdüğünü, ne fırlattığını ve ne yazdırdığını kaydet."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record`, orijinali üretilen ve verilen girdilerle çalıştırır; her çağrının ne döndürdüğünü, ne
fırlattığını ve ne yazdırdığını `rails/port/cases/*.jsonl` içine kaydeder. Bu vakalar, port'un
eşleşmesi gereken spec'tir.

## Testlerin vakaya dönüşür

`--from-tests -- <test command>`, orijinalin kendi test suite'ini fonksiyonu enstrümante ederek
(Python, TypeScript, JavaScript) çalıştırır ve yaptığı her farklı çağrı, üretilen vakaların
yanında bir vakaya dönüşür (yalnızca bunlar için `--no-generate`). Kaynak dosya sonrasında, bir
çökme olsa bile, byte byte geri yüklenir.

## Saat

Fonksiyon saati okuyorsa (`datetime.now`, `Date.now`, `time.time`, `date.today`), `--pin-clock`
ile kaydet. Orijinal bu durumda 2026-01-01T00:00:00Z görür ve `diff`, port'u `Time.now`,
`Date.today` ve `DateTime.now` aynı ana dondurulmuş halde çalıştırır.

Rastgele sayılar diller arasında eşleşemez: bunun yerine rastgele değeri bir argüman yap (ya da
bir generator inject et).
