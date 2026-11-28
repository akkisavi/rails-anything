---
title: "Frontend"
description: "Come React, Vue, Angular e i template lato server si mappano su ERB, Turbo, Stimulus e daisyUI."
---

# Frontend

Il server renderizza l'HTML; Turbo lo fa sembrare una SPA; Stimulus aggiunge i piccoli
comportamenti; daisyUI fornisce i componenti. Il replay confronta le pagine per testo visibile,
quindi mantieni ogni contenuto e ogni flusso; il markup è affar tuo.

## Setup (front-door fa quasi tutto)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` e `daisyui-theme.mjs` stanno accanto (scaricati dalle release di daisyUI; la CLI
  standalone di Tailwind li carica senza Node). Esegui `bin/dev` (o `bin/rails tailwindcss:watch`)
  mentre modifichi le view.
- Tema: `<html data-theme="light">` nel layout; un selettore di tema è un controller Stimulus che
  imposta `document.documentElement.dataset.theme` e lo salva in un cookie.
- Layout: `navbar` di daisyUI (o `drawer` per la navigazione laterale) con i link dell'originale,
  `main` con `container mx-auto p-4`, messaggi flash come `alert alert-success` / `alert-error`.

## Mappatura

| Originale | Rails |
|---|---|
| Componente di pagina / route (React, Vue, Angular, Svelte, pagina Next.js) | Action del controller + `app/views/<resource>/<action>.html.erb` |
| Componente riutilizzabile (`<ProductCard>`) | Partial `_product_card.html.erb` (o un ViewComponent quando si ripete con della logica) |
| Props | Local del partial: `render "product_card", product: p` |
| Link del router lato client (`<Link>`, `router.push`) | `link_to` / `button_to`; Turbo Drive gestisce la navigazione da SPA |
| `useState` / `ref` per stato solo di UI (aperto, tab, toggle) | Controller Stimulus con `static values` e `targets` |
| Fetch e poi render (`useEffect(fetch)`, SWR, React Query) | Render lato server; parti lazy in `<turbo-frame src=... loading="lazy">` |
| Form con submit lato client + API JSON | `form_with model:`; gli errori vengono ri-renderizzati con `status: :unprocessable_entity` |
| Update ottimistico / lista live | Risposta Turbo Stream (`turbo_stream.append/replace/remove`) |
| Aggiornamenti via WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` sul model (Action Cable) |
| Modale | `modal` di daisyUI (`<dialog>`) aperto da un controller Stimulus, contenuto in un `turbo-frame id="modal"` |
| Infinite scroll / "carica altro" | Turbo Frame con `loading="lazy"` per la pagina successiva |
| Ricerca mentre scrivi con debounce | Controller Stimulus che invia il form dopo 300 ms; risultati in un Turbo Frame |
| Validazione lato client (zod, yup) | Validazioni ActiveModel, HTML5 `required`/`pattern`; classe `validator` di daisyUI |
| CSS module / styled-components / classi Bootstrap | Utility Tailwind + componenti daisyUI |
| Store globale (Redux, Pinia, Context) | Lo store è il server; sessione per lo stato per utente; outlet Stimulus per la UI tra controller |
| Stringhe i18n | `config/locales/*.yml` + `t(".key")` |
| Template lato server (Jinja, Thymeleaf, Blade, EJS, Razor, template Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, block/section -> `content_for` / `yield`, include -> partial |

## Componenti daisyUI da usare

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` con `fieldset` + `label` (daisyUI 5), `join` per pulsanti raggruppati e
paginazione, `stat` per le dashboard, `steps` per i wizard, `toast` per i flash, `skeleton` e
`loading` per i frame lazy.

## Regole

- Stessi URL, stessi titoli di pagina (`content_for :title`), stessi heading, label, testi dei
  pulsanti, colonne delle tabelle e stati vuoti dell'originale: il replay controlla il testo.
- I form inviano agli stessi path con gli stessi nomi dei campi, salvo che un ADR dica altrimenti;
  mantieni gli attributi `name` così i casi POST registrati continuano a funzionare.
- Renderizza lato server tutto ciò che l'originale mostrava al primo caricamento; diventano frame
  lazy solo le cose che erano lazy nell'originale.
- Accessibilità: veri `<button>`/`<a>`, `<label for>`, `aria-live` sui target dei Turbo Stream,
  focus spostato dentro le modali. I componenti daisyUI sono accessibili se usi l'elemento giusto.
- Niente `<script>` inline. Il comportamento va in `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), con pin tramite importmap.
- System test (`bin/rails generate system_test`) per ogni flusso che ha comportamento JavaScript.
