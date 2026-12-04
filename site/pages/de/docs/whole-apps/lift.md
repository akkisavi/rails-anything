---
title: "Lift und Cut-over"
description: "Entferne den Proxy, sobald nichts mehr zurückfällt, und stell dann um."
---

# Lift und Cut-over

Wenn die Fallback-Rate bei 0 liegt und jede Unit `gate` besteht:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Übrig bleibt eine reine Rails-App.

## Nach dem Lift

Die Rails-App muss die Struktur des Originals nicht mehr spiegeln. Danach kann ein Umbau folgen
(RESTful Resources, Concerns, Form Objects, Turbo Streams, wo das Original gepollt hat), eine
Änderung nach der anderen, wobei Replay nach jeder Änderung durchlaufen muss.

## Cut-over

Den Cut-over entscheidest du. Lass `app replay`, `bin/rails test` und `drift` in der CI laufen,
solange das Original noch weiterentwickelt wird. Für die Schritte, die nur du erledigen kannst
(DNS, Secrets, Produktions-Deploy, Abschalten des Originals), schreibt der Agent
`rails/port/cutover.sh`: ein interaktives Skript, das dich Schritt für Schritt durchführt und bei
jedem Schritt einen Weg zurück anbietet.
