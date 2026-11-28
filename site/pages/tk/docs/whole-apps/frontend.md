---
title: "Frontend"
description: "React, Vue, Angular we serwer şablonlary ERB, Turbo, Stimulus we daisyUI-a nähili gabat gelýär."
---

# Frontend

Serwer HTML render edýär; Turbo oňa SPA duýgusyny berýär; Stimulus kiçi hereketleri goşýar; daisyUI komponentleri üpjün edýär. Replay sahypalary görünýän tekst boýunça deňeşdirýär, şonuň üçin ähli mazmuny we akymlary saklaň; belgileniş özüňize bagly.

## Sazlamak (front-door köpüsini edýär)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` we `daisyui-theme.mjs` onuň ýanynda ýerleşýär (daisyUI relizlerinden ýüklenýär; Tailwind-iň özbaşdak CLI-si olary Node-syz ýükleýär). View'lary üýtgedeniňizde `bin/dev` (ýa-da `bin/rails tailwindcss:watch`) işlediň.
- Tema: layout-da `<html data-theme="light">`; tema çalşyryjy `document.documentElement.dataset.theme` düzüp, cookie-de saklaýan Stimulus controller-dir.
- Layout: asyl programmanyň baglary bilen daisyUI `navbar` (ýa-da gapdal nawigasiýa üçin `drawer`), `container mx-auto p-4` bilen `main`, flash habarlary üçin `alert alert-success` / `alert-error`.

## Gabatlaşdyrmak

| Asyl | Rails |
|---|---|
| Sahypa / route komponenti (React, Vue, Angular, Svelte, Next.js sahypasy) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Gaýtadan ulanylýan komponent (`<ProductCard>`) | Partial `_product_card.html.erb` (ýa-da mantyk bilen gaýtalananda ViewComponent) |
| Props | Partial local'lary: `render "product_card", product: p` |
| Klient router baglary (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA nawigasiýasyny Turbo Drive ýerine ýetirýär |
| Diňe UI ýagdaýy üçin `useState` / `ref` (açyk, tab, toggle) | `static values` we `targets` bilen Stimulus controller |
| Almak we render etmek (`useEffect(fetch)`, SWR, React Query) | Serwerde render etmek; gijikdirilen bölekler `<turbo-frame src=... loading="lazy">` içinde |
| Klientde iberilýän forma + JSON API | `form_with model:`; ýalňyşlyklar `status: :unprocessable_entity` bilen täzeden render edilýär |
| Optimistik täzelenme / janly sanaw | Turbo Stream jogaby (`turbo_stream.append/replace/remove`) |
| WebSocket / polling täzelenmeleri | `turbo_stream_from @room` + modelde `broadcasts_to` (Action Cable) |
| Modal | Stimulus controller açýan daisyUI `modal` (`<dialog>`), mazmun `turbo-frame id="modal"` içinde |
| Çäksiz aýlamak / "köpräk ýüklemek" | Indiki sahypa üçin `loading="lazy"` bilen Turbo Frame |
| Debounce bilen ýazyp gözlemek | Formany 300 ms soň iberýän Stimulus controller; netijeler Turbo Frame içinde |
| Klient tarapyndaky validasiýa (zod, yup) | ActiveModel validasiýalary, HTML5 `required`/`pattern`; daisyUI `validator` klasy |
| CSS module'lar / styled-components / Bootstrap klaslary | Tailwind utilitalary + daisyUI komponentleri |
| Global store (Redux, Pinia, Context) | Serwer store bolýar; ulanyjy ýagdaýy üçin session; controller'ler arasyndaky UI üçin Stimulus outlet'leri |
| i18n setirleri | `config/locales/*.yml` + `t(".key")` |
| Serwer şablonlary (Jinja, Thymeleaf, Blade, EJS, Razor, Go templates) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, bloklar/bölümler -> `content_for` / `yield`, include'lar -> partial'lar |

## Ulanyp boljak daisyUI komponentleri

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`), `navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`, `fieldset` + `label` bilen `input`/`select`/`textarea` (daisyUI 5), toparlanan düwmeler we sahypalama üçin `join`, dashboard üçin `stat`, wizard üçin `steps`, flash üçin `toast`, gijikdirilen frame'ler üçin `skeleton` we `loading`.

## Düzgünler

- Asyl programmanyň URL-leri, sahypa atlary (`content_for :title`), sözbaşylary, bellikleri, düwme tekstleri, tablisa sütünleri we boş ýagdaýlary birmeňzeş bolsun: replay teksti barlaýar.
- ADR başgaça aýtmasa, formalar şol bir ýollara şol bir meýdan atlary bilen iberilýär; ýazylan POST ýagdaýlary işlemegi üçin `name` atributlaryny saklaň.
- Asyl programmanyň ilkinji ýüklenmede görkezen ähli zadyny serwerde render ediň; diňe asylda gijikdirilen zatlar lazy frame bolýar.
- Elýeterlilik: hakyky `<button>`/`<a>`, `<label for>`, Turbo Stream target'larynda `aria-live`, fokus modal'a geçirilýär. Dogry element ulanylanda daisyUI komponentleri elýeterlidir.
- Inline `<script>` ýok. Hereket `app/javascript/controllers/*_controller.js` (`bin/rails generate stimulus name`) içinde bolup, importmap bilen berkidilýär.
- JavaScript hereketli her akym üçin system test'ler (`bin/rails generate system_test`).
