---
title: "Frontend"
description: "Wie React, Vue, Angular und Server-Templates auf ERB, Turbo, Stimulus und daisyUI abgebildet werden."
---

# Frontend

Der Server rendert HTML; Turbo sorgt dafür, dass es sich wie eine SPA anfühlt; Stimulus ergänzt
das kleine Verhalten; daisyUI liefert die Komponenten. Replay vergleicht Seiten anhand des
sichtbaren Texts, also behalte jeden Inhalt und jeden Ablauf bei; das Markup gehört dir.

## Setup (front-door erledigt das meiste)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` und `daisyui-theme.mjs` liegen daneben (heruntergeladen aus den daisyUI-Releases;
  die Standalone-CLI von Tailwind lädt sie ohne Node). Lass beim Bearbeiten der Views `bin/dev`
  (oder `bin/rails tailwindcss:watch`) laufen.
- Theme: `<html data-theme="light">` im Layout; ein Theme-Switcher ist ein Stimulus-Controller, der
  `document.documentElement.dataset.theme` setzt und den Wert in einem Cookie speichert.
- Layout: daisyUI-`navbar` (oder `drawer` für eine Seitennavigation) mit den Links des Originals,
  `main` mit `container mx-auto p-4`, Flash-Messages als `alert alert-success` / `alert-error`.

## Zuordnung

| Original | Rails |
|---|---|
| Seiten- / Routen-Komponente (React, Vue, Angular, Svelte, Next.js-Page) | Controller-Action + `app/views/<resource>/<action>.html.erb` |
| Wiederverwendbare Komponente (`<ProductCard>`) | Partial `_product_card.html.erb` (oder eine ViewComponent, sobald sie mit Logik mehrfach vorkommt) |
| Props | Partial-Locals: `render "product_card", product: p` |
| Links des Client-Routers (`<Link>`, `router.push`) | `link_to` / `button_to`; Turbo Drive übernimmt die SPA-Navigation |
| `useState` / `ref` für reinen UI-State (offen, Tab, Toggle) | Stimulus-Controller mit `static values` und `targets` |
| Erst fetchen, dann rendern (`useEffect(fetch)`, SWR, React Query) | Auf dem Server rendern; Lazy-Teile in `<turbo-frame src=... loading="lazy">` |
| Formular mit clientseitigem Submit + JSON-API | `form_with model:`; Fehler rendern neu mit `status: :unprocessable_entity` |
| Optimistisches Update / Live-Liste | Turbo-Stream-Response (`turbo_stream.append/replace/remove`) |
| Updates per WebSocket / Polling | `turbo_stream_from @room` + `broadcasts_to` im Model (Action Cable) |
| Modal | daisyUI-`modal` (`<dialog>`), geöffnet von einem Stimulus-Controller, Inhalt in einem `turbo-frame id="modal"` |
| Infinite Scroll / „Mehr laden“ | Turbo Frame mit `loading="lazy"` für die nächste Seite |
| Suche beim Tippen mit Debounce | Stimulus-Controller, der das Formular nach 300 ms absendet; Ergebnisse in einem Turbo Frame |
| Clientseitige Validierung (zod, yup) | ActiveModel-Validierungen, HTML5 `required`/`pattern`; daisyUI-Klasse `validator` |
| CSS Modules / styled-components / Bootstrap-Klassen | Tailwind-Utilities + daisyUI-Komponenten |
| Globaler Store (Redux, Pinia, Context) | Der Server ist der Store; Session für State pro User; Stimulus-Outlets für controllerübergreifende UI |
| i18n-Strings | `config/locales/*.yml` + `t(".key")` |
| Server-Templates (Jinja, Thymeleaf, Blade, EJS, Razor, Go-Templates) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, Blocks/Sections -> `content_for` / `yield`, Includes -> Partials |

## daisyUI-Komponenten, zu denen du greifen solltest

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` mit `fieldset` + `label` (daisyUI 5), `join` für gruppierte Buttons und
Pagination, `stat` für Dashboards, `steps` für Wizards, `toast` für Flash-Messages, `skeleton` und
`loading` für Lazy Frames.

## Regeln

- Dieselben URLs, dieselben Seitentitel (`content_for :title`), dieselben Überschriften, Labels,
  Button-Texte, Tabellenspalten und Empty States wie im Original: Replay prüft den Text.
- Formulare senden an dieselben Pfade mit denselben Feldnamen, sofern ein ADR nichts anderes
  festlegt; behalte die `name`-Attribute bei, damit aufgezeichnete POST-Fälle weiter funktionieren.
- Rendere alles serverseitig, was das Original beim ersten Laden angezeigt hat; nur was im Original
  lazy war, wird zu einem Lazy Frame.
- Barrierefreiheit: echte `<button>`/`<a>`, `<label for>`, `aria-live` auf Turbo-Stream-Targets,
  Fokus in Modals verschieben. daisyUI-Komponenten sind barrierefrei, wenn du das richtige Element
  verwendest.
- Kein Inline-`<script>`. Verhalten gehört in `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), gepinnt über importmap.
- System-Tests (`bin/rails generate system_test`) für jeden Ablauf mit JavaScript-Verhalten.
