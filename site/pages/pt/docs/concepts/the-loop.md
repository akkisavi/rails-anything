---
title: "O ciclo"
description: "Como uma migração avança: plano, gravação, front door, port, diff, gate, lift."
---

# O ciclo

O original continua sendo a fonte da verdade. Uma migração passa pelas mesmas etapas para cada
parte, e o `rails-anything go` diz a você (ou ao seu agente) qual é a próxima.

1. **Planejar**: o `analyze` escreve `rails/port/PLAN.md` com as ondas e as decisões. Você toma
   as decisões; elas são registradas em `rails/port/DECISIONS.md` como ADRs.
2. **Gravar**: o `app record` captura o que a aplicação inteira responde; o `record` captura o que
   funções individuais retornam, lançam e imprimem.
3. **Front door**: o `app front-door` coloca o Rails na frente do original. Toda rota que o Rails ainda
   não assumiu passa por proxy para o original, então a aplicação continua rodando.
4. **Portar**: seu agente porta uma rota ou unidade de cada vez: o `bridge` cria o esqueleto em Ruby e
   o agente escreve o Ruby.
5. **Verificar**: o `diff` (unidades) e o `app replay` (rotas) comparam o port com a gravação.
6. **Gate**: uma parte está pronta quando o `gate` passa.
7. **Lift**: quando nada mais cai para o original, o `app lift` remove o proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Cada execução avança para a próxima etapa e escreve a próxima tarefa em `rails/port/TASK.md`. A
primeira execução faz a análise e para à espera das suas decisões; o `go` aguarda até que o
`DECISIONS.md` tenha pelo menos um ADR.

## Ondas

O `analyze` organiza o trabalho em ondas, da mais baixa para a mais alta, para que os models e
services de uma rota já estejam em Ruby antes do controller dela:

| Onda | O que migra |
|---|---|
| 1 | Models |
| 2 | Lógica de negócio |
| 3 | Rotas e controllers |
| 4 | Views |
| 5 | Jobs e mailers |
| 6 | Lift |

As unidades de uma mesma onda não dependem umas das outras, então uma onda pode ser portada em paralelo.
