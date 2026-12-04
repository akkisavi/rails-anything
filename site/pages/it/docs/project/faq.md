---
title: "FAQ"
description: "Domande frequenti su Rails Anything."
---

# FAQ

## Traduce il mio codice?

No. Il Ruby lo scrive il tuo coding agent. Rails Anything registra il comportamento dell'originale,
mantiene l'app in esecuzione dietro una front door Rails e dice quando ogni pezzo coincide.

## Modifica l'originale?

No. Tutto ciò che scrive sta in `<repo>/rails/`. `--from-tests` strumenta un file sorgente mentre
girano i tuoi test e al termine lo ripristina byte per byte.

## È sicuro eseguirlo sulla mia app?

La registrazione esegue il codice reale dell'originale. Lavora su una copia, con un database di test
(`--db-reset`). Non puntarlo mai su dati di produzione.

## Perché Rails, Hotwire e daisyUI?

Sono lo stack di destinazione di default: HTML renderizzato lato server con Turbo e Stimulus,
stilizzato con Tailwind e daisyUI. I tuoi ADR possono scegliere diversamente.

## Da dove viene l'idea?

Rails Anything si ispira a [rust-anything](https://github.com/erkamyaman/rust-anything) di
Erkam Yaman, che migra le app a Rust nello stesso modo. Se stai portando codice a Rust, usa quello.
