---
title: "O que ele não consegue detectar"
description: "O que passar no gate prova e o que não prova."
---

# O que ele não consegue detectar

Passar significa que o port em Rails bate com todos os casos que foram gravados, nada além disso.

- **Comportamento não gravado** não é verificado. Adicione casos para cada página, formulário, caminho
  de erro e estado autenticado; o `gate` aponta as linhas de `raise`/`throw` que nenhum caso alcança.
- **Aleatoriedade** não consegue bater entre linguagens. Transforme o valor aleatório em um argumento.
- **Tempo** só bate com `--pin-clock`.
- **Diferenças de plataforma** (códigos errno, regras de caminho) podem aparecer como diferenças reais
  quando o original e o port rodam em sistemas operacionais diferentes.
- **Soma de floats**: o CPython 3.12+ usa soma compensada, que o `Array#sum` do Ruby não reproduz
  bit a bit.
- **HTML** é comparado pelo texto visível por padrão: mudanças de markup são livres, o texto não.
