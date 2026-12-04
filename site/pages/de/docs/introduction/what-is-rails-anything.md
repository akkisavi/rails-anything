---
title: "Was ist Rails Anything"
description: "Migriere eine App Stück für Stück nach Ruby on Rails, bei jedem Schritt gegen das Original geprüft."
---

# Was ist Rails Anything

Rails Anything migriert eine App, die in TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust oder Swift geschrieben ist, nach **Ruby on Rails 8** mit Hotwire (Turbo +
Stimulus), Tailwind CSS und daisyUI. Das passiert Stück für Stück, und für jedes Teilstück wird
nachgewiesen, dass es sich wie das Original verhält.

Dein Coding-Agent schreibt den Ruby-Code. Rails Anything liefert ihm die Ground Truth: Die Spec ist
das **aufgezeichnete Verhalten** des Originals, nicht seine Tests und auch nicht, wie jemand den
Code liest.

## Was es macht und was nicht

Rails Anything übersetzt keinen Code. Es liefert, was ein Agent nicht erraten kann:

- **einen Plan**: `analyze` listet Sprachen, Frameworks, Routen, Templates und Funktionen in Wellen
  auf, dazu jede Abhängigkeit mit ihrem Rails-Gegenstück und die Entscheidungen, die mit dir zu
  klären sind;
- **eine Aufzeichnung**: `record` führt die Funktionen des Originals mit generierten und
  vorgegebenen Eingaben aus, und `app record` speichert, was jeder HTTP-Request (oder CLI-Aufruf)
  antwortet, inklusive Seiteneffekten;
- **eine laufende App**: Die Front Door stellt Rails vor das Original und leitet jede Route, die
  Rails noch nicht übernommen hat, per Proxy weiter, sodass die App die ganze Zeit funktioniert;
- **ein Urteil**: `diff` und `app replay` vergleichen den Rails-Port mit der Aufzeichnung, und ein
  Teilstück ist erst fertig, wenn `gate` durchläuft.

## Was als fertig gilt

Das Verhalten, nicht deine Tests. Ein Teilstück ist fertig, wenn `gate` durchläuft: Jeder
aufgezeichnete Fall stimmt überein, und alle Checks bestehen: die auf bearbeitete Aufzeichnungen,
Stubs, in den Port kopierte aufgezeichnete Antworten, nicht aufgezeichnete Fehlerpfade und weniger
Tests als vorher, dazu rubocop und brakeman. Dein eigenes `bin/rails test` läuft ebenfalls.

## Wo was liegt

Alles, was es schreibt, liegt in `<repo>/rails/`: die Rails-App und `rails/port/` mit Plan,
Entscheidungen, Glossar, Regeln, aufgezeichneten Fällen und der Port-Map. Das Original wird nie
verändert.

## Weiter

- [Schnellstart](/de/docs/introduction/quick-start)
- [Der Loop](/de/docs/concepts/the-loop)
- [Eine ganze App portieren](/de/docs/whole-apps/overview)
