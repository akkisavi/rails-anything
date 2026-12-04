---
title: "Cos'è Rails Anything"
description: "Migra un'app a Ruby on Rails un pezzo alla volta, verificata rispetto all'originale a ogni passo."
---

# Cos'è Rails Anything

Rails Anything migra un'app scritta in TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust o Swift a **Ruby on Rails 8** con Hotwire (Turbo + Stimulus), Tailwind CSS
e daisyUI. Lo fa un pezzo alla volta, e dimostra che ogni pezzo si comporta come l'originale.

Il Ruby lo scrive il tuo coding agent. Rails Anything gli fornisce la ground truth: la specifica è il
**comportamento registrato** dell'originale, non i suoi test e non l'interpretazione del codice di
qualcuno.

## Cosa fa e cosa non fa

Rails Anything non traduce il codice. Fornisce quello che un agente non può indovinare:

- **un piano**: `analyze` elenca linguaggi, framework, route, template e funzioni a ondate,
  ogni dipendenza con il suo equivalente Rails, e le decisioni da prendere insieme a te;
- **una registrazione**: `record` esegue le funzioni dell'originale su input generati e forniti, e
  `app record` salva cosa risponde ogni richiesta HTTP (o invocazione della CLI), effetti collaterali inclusi;
- **un'app in esecuzione**: la front door mette Rails davanti all'originale e fa da proxy per ogni
  route che Rails non gestisce ancora, così l'app continua a funzionare per tutto il tempo;
- **un verdetto**: `diff` e `app replay` confrontano il port Rails con la registrazione, e un pezzo
  è finito solo quando `gate` passa.

## Cosa conta come finito

Il comportamento, non i tuoi test. Un pezzo è finito quando `gate` passa: ogni caso registrato
coincide, e passano tutti i controlli su registrazioni modificate, stub, risposte registrate
incollate nel port, percorsi di errore non registrati, meno test di prima, rubocop e brakeman.
Vengono eseguiti anche i tuoi `bin/rails test`.

## Dove stanno le cose

Tutto ciò che scrive sta in `<repo>/rails/`: l'app Rails e `rails/port/` con il piano, le
decisioni, il glossario, le regole, i casi registrati e la mappa del port. L'originale non viene
mai modificato.

## Prossimi passi

- [Guida rapida](/it/docs/introduction/quick-start)
- [Il ciclo](/it/docs/concepts/the-loop)
- [Porta un'app completa](/it/docs/whole-apps/overview)
