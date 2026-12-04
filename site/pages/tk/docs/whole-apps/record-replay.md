---
title: "Ýazga almak we gaýtadan işletmek"
description: "Her HTTP isleginiň jogabyny gapdal täsirleri bilen ýazga alyň we Rails arkaly gaýtadan işlediň."
---

# Ýazga almak we gaýtadan işletmek

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Başlatmak buýrugy `PORT` okaýar ýa-da `{port}` ulanýar (kesgitlenen bolsa `--port`). Parametersiz GET route'lary koddan tapylýar; galan zatlaryň hemmesi `inputs.jsonl`-den alynýar (her setirde `{"name", "method", "path", "headers", "body"}`).

Her ýagdaý statusy, ugrukdyrmalary, JSON-y we sahypa tekstini saklaýar. **Her GET iki gezek işleýär**: işledilişler arasynda üýtgeýän bahalar `[..]` wildcard bolýar.

## Gapdal täsirler

Kartdan töleg almagy ýa-da çeki ibermegi unudan port barlagdan geçmeli däl:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` programmanyň öz sazlamasyny her çagyrmany ýazýan ýerli ornuny tutuja gönükdirýär: `http`, `smtp`, `smtp_host` we `smtp_port`. `--db-dump` her GET däl islegden soň işleýär we onuň setirleri ýagdaýyň bölegidir. Replay Rails programmasy üçin hem şol üýtgeýänleri düzýär, programma hem olary okamaly.

## CLI programmalary

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Çagyrmalary `cli.jsonl` içinde sanaň (`{"name", "args": [...], "stdin", "env"}`). Her biri repository-niň wagtlaýyn nusgasynda iki gezek işleýär; çykyş kody, stdout, stderr we ýazan faýllary ýagdaýy düzýär.

## Gaýtadan işletmek

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Sahypalar görünýän tekst boýunça deňeşdirilýär, şonuň üçin belgileniş täze bolsa-da her sözbaşy, bellik, baha we boş ýagdaý saklanmaly. JSON takyk gabat gelmeli.
