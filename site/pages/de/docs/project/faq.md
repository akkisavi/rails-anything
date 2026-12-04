---
title: "FAQ"
description: "Häufige Fragen zu Rails Anything."
---

# FAQ

## Übersetzt es meinen Code?

Nein. Dein Coding-Agent schreibt den Ruby-Code. Rails Anything zeichnet das Verhalten des Originals
auf, hält die App hinter einer Rails-Front-Door am Laufen und sagt dir, wann jedes Teilstück
übereinstimmt.

## Verändert es das Original?

Nein. Alles, was es schreibt, liegt in `<repo>/rails/`. `--from-tests` instrumentiert eine
Quelldatei, während deine Tests laufen, und stellt sie danach Byte für Byte wieder her.

## Kann ich es gefahrlos auf meine App loslassen?

Beim Aufzeichnen läuft der echte Code des Originals. Arbeite auf einer Kopie und mit einer
Testdatenbank (`--db-reset`). Richte es nie auf Produktionsdaten.

## Warum Rails, Hotwire und daisyUI?

Das ist der Standard-Zielstack: serverseitig gerendertes HTML mit Turbo und Stimulus, gestylt mit
Tailwind und daisyUI. Deine ADRs können etwas anderes festlegen.

## Woher kommt die Idee?

Rails Anything ist inspiriert von [rust-anything](https://github.com/erkamyaman/rust-anything) von
Erkam Yaman, das Apps auf dieselbe Weise nach Rust migriert. Wenn du Code nach Rust bringen willst,
nimm das.
