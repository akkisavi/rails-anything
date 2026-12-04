---
title: "O que é o Rails Anything"
description: "Migre uma aplicação para Ruby on Rails uma parte de cada vez, comparando com o original a cada passo."
---

# O que é o Rails Anything

O Rails Anything migra uma aplicação escrita em TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust ou Swift para **Ruby on Rails 8** com Hotwire (Turbo + Stimulus), Tailwind CSS
e daisyUI. Ele faz isso uma parte de cada vez e prova que cada parte se comporta como o original.

Seu agente de código escreve o Ruby. O Rails Anything fornece a ele a verdade de referência: o
**comportamento gravado** do original é a especificação, não os testes dele nem a leitura que alguém
faz do código.

## O que ele faz e o que não faz

O Rails Anything não traduz código. Ele fornece o que um agente não consegue adivinhar:

- **um plano**: o `analyze` lista linguagens, frameworks, rotas, templates e funções em ondas,
  cada dependência com seu equivalente em Rails e as decisões a tomar com você;
- **uma gravação**: o `record` executa as funções do original com entradas geradas e fornecidas, e o
  `app record` salva o que cada requisição HTTP (ou invocação da CLI) responde, incluindo efeitos
  colaterais;
- **uma aplicação rodando**: o front door coloca o Rails na frente do original e faz proxy de toda
  rota que o Rails ainda não assumiu, então a aplicação continua funcionando o tempo todo;
- **um veredito**: o `diff` e o `app replay` comparam o port em Rails com a gravação, e uma parte só
  está pronta quando o `gate` passa.

## O que conta como pronto

O comportamento, não os seus testes. Uma parte está pronta quando o `gate` passa: todos os casos
gravados batem, e as verificações de gravações editadas, stubs, respostas gravadas coladas no port,
caminhos de erro não gravados, menos testes do que antes, rubocop e brakeman passam. Seu próprio
`bin/rails test` também é executado.

## Onde as coisas ficam

Tudo o que ele escreve fica em `<repo>/rails/`: a aplicação Rails e `rails/port/` com o plano,
as decisões, o glossário, as regras, os casos gravados e o mapa do port. O original nunca é modificado.

## Próximos passos

- [Início rápido](/pt/docs/introduction/quick-start)
- [O ciclo](/pt/docs/concepts/the-loop)
- [Portar uma aplicação inteira](/pt/docs/whole-apps/overview)
