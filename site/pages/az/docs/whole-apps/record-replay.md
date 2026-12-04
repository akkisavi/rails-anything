---
title: "Qeyd və təkrar icra"
description: "Yan təsirlər daxil olmaqla hər HTTP sorğusunun cavabını qeydə alın və Rails vasitəsilə təkrar icra edin."
---

# Qeyd və təkrar icra

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Başlatma əmri `PORT` dəyişənini oxuyur və ya `{port}` istifadə edir (sabitdirsə `--port`). Parametrsiz GET marşrutları koddan aşkarlanır; qalan hər şey `inputs.jsonl` faylından gəlir (hər sətirdə `{"name", "method", "path", "headers", "body"}`).

Hər hal statusu, yönləndirmələri, JSON-u və səhifə mətnini saxlayır. **Hər GET iki dəfə işləyir**: icralar arasında dəyişən dəyərlər `[..]` əvəzedicilərinə çevrilir.

## Yan təsirlər

Kartdan ödəniş almağı və ya qəbz göndərməyi unudan köçürmə uğursuz olmalıdır:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` tətbiqin öz parametrini hər çağırışı qeydə alan yerli əvəzediciyə yönəldir: `http`, `smtp`, `smtp_host` və `smtp_port`. `--db-dump` GET olmayan hər sorğudan sonra işləyir və onun sətirləri halın bir hissəsidir. Replay Rails tətbiqi üçün eyni dəyişənləri təyin edir; Rails tətbiqi də onları oxumalıdır.

## CLI tətbiqləri

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Çağırışları `cli.jsonl` faylında sadalayın (`{"name", "args": [...], "stdin", "env"}`). Hər biri repozitoriyanın müvəqqəti surətində iki dəfə işləyir; çıxış kodu, stdout, stderr və yazdığı fayllar halı təşkil edir.

## Təkrar icra

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Səhifələr görünən mətnə görə müqayisə edilir, buna görə markup yenidir, lakin hər başlıq, etiket, qiymət və boş vəziyyət yenə mövcud olmalıdır. JSON tam uyğun gəlməlidir.
