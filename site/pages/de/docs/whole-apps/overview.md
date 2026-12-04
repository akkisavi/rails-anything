---
title: "Eine ganze App portieren"
description: "Von der Original-App zu einer eigenständigen Rails-8-App, lauffähig bei jedem Schritt."
---

# Eine ganze App portieren

Das Ziel: eine eigenständige Rails-8-App (Hotwire, Tailwind, daisyUI), die das tut, was das
Original tut, wobei das Original nur noch als Referenz dient. Die App bleibt bei jedem Schritt
lauffähig:

1. **Ausfragen**: Jede Entscheidung, von der der Port abhängt, wird mit dir geklärt und als ADR in
   `rails/port/DECISIONS.md` festgehalten.
2. **Zeichne** die ganze App über HTTP oder die CLI **auf**: [Record und Replay](/de/docs/whole-apps/record-replay).
3. **Front Door**: Rails übernimmt den Einstiegspunkt und leitet weiter, was noch nicht portiert
   ist: [Front Door und Wire](/de/docs/whole-apps/front-door).
4. **Portiere Route für Route**, die niedrigste Welle zuerst, mit Replay nach jeder Route.
5. **Lift**, wenn nichts mehr zurückfällt: [Lift und Cut-over](/de/docs/whole-apps/lift).

## Die Entscheidungen

- **Form und Umfang**: welche Einstiegspunkte, jedes Feature oder tote weglassen, Admin-Bereiche,
  APIs.
- **Frontend**: jede Seite als ERB + Turbo + Stimulus + daisyUI neu bauen (Standard); welches Theme.
- **Maßstab für Gleichwertigkeit**: JSON exakt (Standard); HTML nach sichtbarem Text (Standard),
  nur Status oder exakt.
- **Daten**: zuerst dieselbe Datenbank und dieselben Tabellen, oder ein neues Schema mit einer
  Datenmigration.
- **Auth und Sessions**: Format der Passwort-Hashes, Cookies und API-Tokens, die weiter
  funktionieren müssen.
- **Kompatibilität**: URLs, JSON-Feldnamen, Statuscodes, Umgebungsvariablen, Uploads, Webhooks,
  E-Mails.
- **Hintergrundjobs und Realtime**: Active Job auf Solid Queue; Action Cable / Turbo Streams.
- **Checkpoints und Cut-over**: wann für dein Go angehalten wird, und das Deploy-Ziel.

## Die Map

Ein Port einer ganzen App dauert länger als eine Session, deshalb trägt `rails/port/MAP.md` ihn von
Session zu Session: das Ziel, ein Index der ADRs, jede Route und Unit mit ihrem Zustand (`open`,
`claimed`, `done`), offene Fragen und was außerhalb des Umfangs liegt.
`rails-anything app status <repo> --write` erzeugt `rails/port/PORT_MAP.md` aus den gemessenen Werten.
