---
title: "Diff, bilinen farklar ve drift"
description: "Kaydedilen vakaları Ruby port'una karşı yeniden oynat."
---

# Diff, bilinen farklar ve drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff`, kaydedilen her vakayı Ruby port'una karşı yeniden oynatır. Sonuç **N/N** olmalıdır.
Uyuşmazlıkları gruplar ve her birinin ilk nerede ayrıştığını belirtir. Bir uyuşmazlık bir
davranış farkıdır: kaydı değil, port'u düzelt.

## Değerler nasıl karşılaştırılır

- Hata aileleri diller arasında eşlenir: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; düz `Error` / `RuntimeException` -> `RuntimeError`.
- Mesajlar yalnızca `diff --messages` ile karşılaştırılır.
- Sayılar tiplerini korur: `diff`, `1` ile `1.0` değerini ayırt eder.

## Tıkanma

Port'ta art arda yapılan üç değişiklik hiçbir yeni vakayı eşleştirmezse `diff`, port'un
**tıkandığını** (stalled) söyler. Düzenlemeyi bırak, kalan uyuşmazlıkları kullanıcıya göster ve
sor: eksik olan kuralı biliyor olabilir.

## Bilinen farklar

Bir port davranışı korur, bug'lar dahil. Bilinen bir bug'ı olduğu gibi port et; `gate` geçtikten
sonra, değiştirdiği her vakayı `rails/port/known-diffs.jsonl` içine
(`{"unit", "args", "actual", "reason"}`) yazarak ve kullanıcının onayını alarak ayrı bir
değişiklikte düzelt.

## Drift

```sh
rails-anything drift <repo>
```

Orijinal değişmeye devam mı ediyor? `drift`, orijinali kaydedilmiş her birim vakası ve HTTP/CLI
vakası üzerinde yeniden çalıştırır; artık farklı yanıt verenleri ve hiçbir vakanın kaydetmediği
route'ları listeler. Drift olan her birim için tekrar `record`, ardından `diff` çalıştır: yeni
uyuşmazlıklar upstream'de değişen şeylerdir.
