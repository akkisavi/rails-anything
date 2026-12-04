---
title: "Portar uma aplicação inteira"
description: "Da aplicação original a uma aplicação Rails 8 independente, funcionando a cada passo."
---

# Portar uma aplicação inteira

O objetivo: uma aplicação Rails 8 independente (Hotwire, Tailwind, daisyUI) que faz o que o original
faz, com o original mantido só como referência. A aplicação continua executável a cada passo:

1. **Questionar**: cada decisão de que o port depende é tomada com você e registrada como ADR em
   `rails/port/DECISIONS.md`.
2. **Gravar** a aplicação inteira via HTTP ou pela CLI: [Record e replay](/pt/docs/whole-apps/record-replay).
3. **Front door**: o Rails assume o ponto de entrada e faz proxy do que ainda não foi portado:
   [Front door e wire](/pt/docs/whole-apps/front-door).
4. **Portar rota por rota**, da onda mais baixa para a mais alta, fazendo replay após cada uma.
5. **Lift** quando nada mais cair para o original: [Lift e cut-over](/pt/docs/whole-apps/lift).

## As decisões

- **Forma e escopo**: quais pontos de entrada, todas as funcionalidades ou descartar as mortas, áreas
  de admin, APIs.
- **Frontend**: reconstruir cada página como ERB + Turbo + Stimulus + daisyUI (padrão); qual tema.
- **Critério de equivalência**: JSON exato (padrão); HTML pelo texto visível (padrão), só status ou exato.
- **Dados**: primeiro o mesmo banco de dados e as mesmas tabelas, ou um novo schema com migração de dados.
- **Autenticação e sessões**: formato do hash de senha, cookies e tokens de API que precisam continuar
  funcionando.
- **Compatibilidade**: URLs, nomes de campos JSON, códigos de status, variáveis de ambiente, uploads,
  webhooks, e-mails.
- **Trabalho em segundo plano e tempo real**: Active Job sobre Solid Queue; Action Cable / Turbo Streams.
- **Checkpoints e cut-over**: quando parar para o seu sinal verde, e o destino do deploy.

## O mapa

O port de uma aplicação inteira dura mais do que uma sessão, então o `rails/port/MAP.md` o carrega de
uma sessão para a outra: o objetivo, um índice dos ADRs, cada rota e unidade com seu estado (`open`,
`claimed`, `done`), as perguntas em aberto e o que está fora do escopo. O
`rails-anything app status <repo> --write` gera o `rails/port/PORT_MAP.md` a partir do que é medido.
