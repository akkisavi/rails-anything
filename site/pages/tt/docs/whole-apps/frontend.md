---
title: "Frontend"
description: "React, Vue, Angular һәм сервер шаблоннарының ERB, Turbo, Stimulus һәм daisyUI-га туры килүе."
---

# Frontend

Сервер HTML күрсәтә; Turbo аңа SPA хисе бирә; Stimulus кечкенә тәртипләрне өсти; daisyUI компонентлар бирә. Replay битләрне күренгән текст буенча чагыштыра, шуңа һәр эчтәлекне һәм агымны саклагыз; markup сезнеке.

## Көйләү (күпчелеген front-door башкара)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` һәм `daisyui-theme.mjs` аның янында урнаша (daisyUI релизларыннан йөкләнә; Tailwind-ның мөстәкыйль CLI-сы аларны Node-сыз йөкли). View-ларны үзгәрткәндә `bin/dev` (яки `bin/rails tailwindcss:watch`) эшләтегез.
- Тема: layout эчендә `<html data-theme="light">`; тема күчергече — `document.documentElement.dataset.theme` билгеләп, аны cookie-да саклаучы Stimulus controller.
- Layout: оригинал сылтамалары белән daisyUI `navbar` (яки ян навигация өчен `drawer`), `container mx-auto p-4` белән `main`, `alert alert-success` / `alert-error` рәвешендәге flash хәбәрләр.

## Туры китерү

| Оригинал | Rails |
|---|---|
| Бит / маршрут компоненты (React, Vue, Angular, Svelte, Next.js бите) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Кабат кулланыла торган компонент (`<ProductCard>`) | `_product_card.html.erb` partial-ы (яки логика белән кабатланса ViewComponent) |
| Props | Partial locals: `render "product_card", product: p` |
| Клиент router сылтамалары (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA навигациясен Turbo Drive башкара |
| UI халәте өчен генә `useState` / `ref` (ачык, tab, toggle) | `static values` һәм `targets` белән Stimulus controller |
| Башта fetch, аннары render (`useEffect(fetch)`, SWR, React Query) | Серверда render; соңрак йөкләнгән өлешләр `<turbo-frame src=... loading="lazy">` эчендә |
| Клиент submit + JSON API белән форма | `form_with model:`; хаталар `status: :unprocessable_entity` белән яңадан күрсәтелә |
| Optimistic update / тере исемлек | Turbo Stream җавабы (`turbo_stream.append/replace/remove`) |
| WebSocket / polling яңартулары | `turbo_stream_from @room` + модельдә `broadcasts_to` (Action Cable) |
| Modal | Stimulus controller ача торган daisyUI `modal` (`<dialog>`), эчтәлеге `turbo-frame id="modal"` эчендә |
| Чиксез scroll / "күбрәк йөкләү" | Киләсе бит өчен `loading="lazy"` белән Turbo Frame |
| Соңга калдырып язганда эзләү | Форманы 300 ms соң җибәрүче Stimulus controller; нәтиҗәләр Turbo Frame эчендә |
| Клиент тикшерүе (zod, yup) | ActiveModel тикшерүләре, HTML5 `required`/`pattern`; daisyUI `validator` классы |
| CSS modules / styled-components / Bootstrap класслары | Tailwind utility-лары + daisyUI компонентлары |
| Глобаль store (Redux, Pinia, Context) | Сервер — store; кулланучы халәте өчен session; controller-лар арасында UI өчен Stimulus outlets |
| i18n юллары | `config/locales/*.yml` + `t(".key")` |
| Сервер шаблоннары (Jinja, Thymeleaf, Blade, EJS, Razor, Go templates) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, blocks/sections -> `content_for` / `yield`, includes -> partial-лар |

## Кулланырлык daisyUI компонентлары

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`fieldset` + `label` белән `input`/`select`/`textarea` (daisyUI 5), төркемләнгән төймәләр һәм битләү өчен `join`, dashboard өчен `stat`, wizard өчен `steps`, flash өчен `toast`, соңрак йөкләнгән frame өчен `skeleton` һәм `loading`.

## Кагыйдәләр

- Оригиналдагы кебек URL-лар, бит исемнәре (`content_for :title`), башлыклар, тамгалар, төймә тексты, таблица баганалары һәм буш халәтләр: replay текстны тикшерә.
- ADR башкача әйтмәсә, формалар шул ук кыр исемнәре белән шул ук юлларга POST җибәрә; язылган POST очраклары эшләсен өчен `name` атрибутларын саклагыз.
- Оригинал беренче йөкләүдә күрсәткән бар нәрсәне серверда күрсәтегез; оригиналда соңрак йөкләнгәннәр генә соңрак йөкләнгән frame була.
- Уңайлылык: чын `<button>`/`<a>`, `<label for>`, Turbo Stream максатларында `aria-live`, фокусны modal эченә күчерү. Дөрес элемент кулланганда daisyUI компонентлары уңайлы.
- Inline `<script>` юк. Тәртип `app/javascript/controllers/*_controller.js` эчендә (`bin/rails generate stimulus name`), importmap белән беркетелгән.
- JavaScript тәртибе булган һәр агым өчен система тестлары (`bin/rails generate system_test`).
