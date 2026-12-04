---
title: "Record e replay"
description: "Grave o que cada requisição HTTP responde, incluindo efeitos colaterais, e reproduza tudo pelo Rails."
---

# Record e replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

O comando de inicialização lê `PORT` ou usa `{port}` (`--port` se a porta for fixa). As rotas GET sem
parâmetros são descobertas a partir do código; todo o resto vem de `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` por linha).

Cada caso salva o status, os redirecionamentos, o JSON e o texto da página. **Cada GET roda duas
vezes**: valores que mudam entre as execuções viram curingas `[..]`.

## Efeitos colaterais

Um port que esquece de cobrar o cartão ou de enviar o recibo precisa falhar:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` aponta a configuração da própria aplicação para um substituto local que grava
cada chamada: `http`, `smtp`, `smtp_host` e `smtp_port`. O `--db-dump` roda após cada requisição que não
seja GET, e as linhas dele fazem parte do caso. O replay define as mesmas variáveis para a aplicação
Rails, que também precisa lê-las.

## Aplicações de CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Liste as invocações em `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Cada uma roda duas
vezes em uma cópia descartável do repositório; o exit code, o stdout, o stderr e os arquivos que ela
escreve formam o caso.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

As páginas são comparadas pelo texto visível, então o markup é novo, mas cada cabeçalho, label, preço
e estado vazio ainda precisa estar lá. O JSON precisa bater exatamente.
