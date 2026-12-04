---
title: "FAQ"
description: "Perguntas frequentes sobre o Rails Anything."
---

# FAQ

## Ele traduz meu código?

Não. Seu agente de código escreve o Ruby. O Rails Anything grava o comportamento do original, mantém a
aplicação rodando atrás de um front door em Rails e diz quando cada parte bate.

## Ele altera o original?

Não. Tudo o que ele escreve fica em `<repo>/rails/`. O `--from-tests` instrumenta um arquivo-fonte
enquanto seus testes rodam e o restaura byte a byte em seguida.

## É seguro executá-lo na minha aplicação?

A gravação executa o código real do original. Trabalhe em uma cópia, com um banco de dados de teste
(`--db-reset`). Nunca aponte para dados de produção.

## Por que Rails, Hotwire e daisyUI?

Eles formam a stack de destino padrão: HTML renderizado no servidor com Turbo e Stimulus, estilizado com
Tailwind e daisyUI. Seus ADRs podem escolher outra coisa.

## De onde veio a ideia?

O Rails Anything foi inspirado no [rust-anything](https://github.com/erkamyaman/rust-anything), de
Erkam Yaman, que migra aplicações para Rust da mesma forma. Se você está levando código para Rust,
use-o.
