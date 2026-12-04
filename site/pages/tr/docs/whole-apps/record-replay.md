---
title: "Record ve replay"
description: "Her HTTP isteğinin verdiği yanıtı yan etkileriyle birlikte kaydet ve Rails üzerinden yeniden oynat."
---

# Record ve replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Başlatma komutu `PORT` değerini okur ya da `{port}` kullanır (sabitse `--port`). Parametresiz GET
route'ları koddan bulunur; geri kalan her şey `inputs.jsonl` dosyasından gelir (her satırda
`{"name", "method", "path", "headers", "body"}`).

Her vaka status'u, yönlendirmeleri, JSON'u ve sayfa metnini kaydeder. **Her GET iki kez
çalışır**: çalıştırmalar arasında değişen değerler `[..]` wildcard'larına dönüşür.

## Yan etkiler

Kartı çekmeyi ya da makbuzu göndermeyi unutan bir port başarısız olmalıdır:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND`, uygulamanın kendi ayarını her çağrıyı kaydeden yerel bir yedeğe
yönlendirir: `http`, `smtp`, `smtp_host` ve `smtp_port`. `--db-dump` GET olmayan her istekten
sonra çalışır ve ürettiği satırlar vakanın bir parçasıdır. Replay aynı değişkenleri Rails
uygulaması için de ayarlar; Rails uygulaması da bunları okumalıdır.

## CLI uygulamaları

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Çağrıları `cli.jsonl` içinde listele (`{"name", "args": [...], "stdin", "env"}`). Her biri,
reponun geçici bir kopyasında iki kez çalışır; exit kodu, stdout, stderr ve yazdığı dosyalar
vakayı oluşturur.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Sayfalar görünen metne göre karşılaştırılır; yani markup yenidir ama her başlık, etiket, fiyat ve
boş durum hâlâ orada olmalıdır. JSON birebir eşleşmelidir.
