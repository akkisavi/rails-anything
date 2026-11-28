---
title: "Frontend"
description: "React, Vue, Angular және сервер шаблондарының ERB, Turbo, Stimulus және daisyUI-ге сәйкестігі."
---

# Frontend

Сервер HTML көрсетеді; Turbo оған SPA әсерін береді; Stimulus шағын әрекеттерді қосады; daisyUI компоненттерді береді. Replay беттерді көрінетін мәтін бойынша салыстырады, сондықтан әр мазмұн мен ағынды сақтаңыз; markup өз еркіңізде.

## Орнату (көбін front-door орындайды)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` және `daisyui-theme.mjs` оның жанында орналасады (daisyUI релиздерінен жүктеледі; Tailwind дербес CLI оларды Node-сыз жүктейді). View өңдегенде `bin/dev` (немесе `bin/rails tailwindcss:watch`) іске қосыңыз.
- Тақырып: layout ішінде `<html data-theme="light">`; тақырып ауыстырғышы `document.documentElement.dataset.theme` орнатып, cookie-де сақтайтын Stimulus controller.
- Layout: түпнұсқа сілтемелері бар daisyUI `navbar` (немесе бүйір навигацияға `drawer`), `container mx-auto p-4` бар `main`, `alert alert-success` / `alert-error` түріндегі flash хабарламалар.

## Сәйкестік

| Түпнұсқа | Rails |
|---|---|
| Бет / маршрут компоненті (React, Vue, Angular, Svelte, Next.js беті) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Қайта пайдаланылатын компонент (`<ProductCard>`) | `_product_card.html.erb` partial-ы (немесе логикамен қайталанса ViewComponent) |
| Props | Partial locals: `render "product_card", product: p` |
| Клиент router сілтемелері (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA навигациясын Turbo Drive орындайды |
| Тек UI күйіне арналған `useState` / `ref` (ашық, tab, toggle) | `static values` және `targets` бар Stimulus controller |
| Алдымен fetch, содан кейін render (`useEffect(fetch)`, SWR, React Query) | Серверде render; жалқау бөліктер `<turbo-frame src=... loading="lazy">` ішінде |
| Клиенттік submit + JSON API бар форма | `form_with model:`; қателер `status: :unprocessable_entity` арқылы қайта көрсетіледі |
| Optimistic update / тірі тізім | Turbo Stream жауабы (`turbo_stream.append/replace/remove`) |
| WebSocket / polling жаңартулары | `turbo_stream_from @room` + модельдегі `broadcasts_to` (Action Cable) |
| Modal | Stimulus controller ашатын daisyUI `modal` (`<dialog>`), мазмұны `turbo-frame id="modal"` ішінде |
| Шексіз scroll / "көбірек жүктеу" | Келесі бет үшін `loading="lazy"` бар Turbo Frame |
| Кідіріспен тергенде іздеу | Форманы 300 ms кейін жіберетін Stimulus controller; нәтижелер Turbo Frame ішінде |
| Клиенттік тексеру (zod, yup) | ActiveModel тексерулері, HTML5 `required`/`pattern`; daisyUI `validator` класы |
| CSS modules / styled-components / Bootstrap кластары | Tailwind utility және daisyUI компоненттері |
| Global store (Redux, Pinia, Context) | Сервер — store; әр пайдаланушы күйіне session; controller аралық UI үшін Stimulus outlets |
| i18n жолдары | `config/locales/*.yml` + `t(".key")` |
| Сервер шаблондары (Jinja, Thymeleaf, Blade, EJS, Razor, Go templates) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, блоктар/бөлімдер -> `content_for` / `yield`, includes -> partial |

## Қолдануға болатын daisyUI компоненттері

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`fieldset` + `label` бар `input`/`select`/`textarea` (daisyUI 5), топталған түймелер мен беттеу үшін `join`, dashboard үшін `stat`, wizard үшін `steps`, flash үшін `toast`, жалқау frame үшін `skeleton` және `loading`.

## Ережелер

- Түпнұсқадағыдай URL, бет тақырыптары (`content_for :title`), тақырыпшалар, белгілер, түйме мәтіні, кесте бағандары және бос күйлер: replay мәтінді тексереді.
- ADR басқаша көрсетпесе, формалар бірдей өріс атауларымен бірдей жолдарға POST жібереді; жазылған POST жағдайлары жұмыс істеуі үшін `name` атрибуттарын сақтаңыз.
- Түпнұсқаның алғашқы жүктеуде көрсеткенінің бәрін серверде көрсетіңіз; тек түпнұсқада жалқау жүктелген нәрсе жалқау frame болады.
- Қолжетімділік: нақты `<button>`/`<a>`, `<label for>`, Turbo Stream мақсаттарында `aria-live`, фокусты modal ішіне көшіру. Дұрыс элемент қолданылғанда daisyUI компоненттері қолжетімді.
- Inline `<script>` жоқ. Әрекет `app/javascript/controllers/*_controller.js` ішінде (`bin/rails generate stimulus name`), importmap арқылы бекітіледі.
- JavaScript әрекеті бар әр ағын үшін жүйелік тесттер (`bin/rails generate system_test`).
