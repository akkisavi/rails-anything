---
title: "Frontend"
description: "Bagaimana React, Vue, Angular, dan template server dipetakan ke ERB, Turbo, Stimulus, dan daisyUI."
---

# Frontend

Server me-render HTML; Turbo membuatnya terasa seperti SPA; Stimulus menambahkan perilaku-perilaku
kecil; daisyUI menyediakan komponennya. Replay membandingkan halaman berdasarkan teks yang
terlihat, jadi pertahankan setiap konten dan setiap alur; markup-nya bebas Anda tentukan.

## Setup (sebagian besar dikerjakan front-door)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` dan `daisyui-theme.mjs` berada di sebelahnya (diunduh dari rilis daisyUI; CLI
  standalone Tailwind memuatnya tanpa Node). Jalankan `bin/dev` (atau `bin/rails tailwindcss:watch`)
  selama mengedit view.
- Tema: `<html data-theme="light">` di layout; pengalih tema adalah controller Stimulus yang
  mengatur `document.documentElement.dataset.theme` dan menyimpannya di cookie.
- Layout: `navbar` daisyUI (atau `drawer` untuk navigasi samping) berisi link dari aplikasi asli,
  `main` dengan `container mx-auto p-4`, flash message sebagai `alert alert-success` / `alert-error`.

## Pemetaan

| Asli | Rails |
|---|---|
| Komponen halaman / route (React, Vue, Angular, Svelte, halaman Next.js) | Action controller + `app/views/<resource>/<action>.html.erb` |
| Komponen yang dipakai ulang (`<ProductCard>`) | Partial `_product_card.html.erb` (atau ViewComponent jika dipakai berulang dengan logika) |
| Props | Local partial: `render "product_card", product: p` |
| Link router di client (`<Link>`, `router.push`) | `link_to` / `button_to`; Turbo Drive menangani navigasi ala SPA |
| `useState` / `ref` untuk state khusus UI (open, tab, toggle) | Controller Stimulus dengan `static values` dan `targets` |
| Fetch lalu render (`useEffect(fetch)`, SWR, React Query) | Render di server; bagian lazy di `<turbo-frame src=... loading="lazy">` |
| Form dengan submit di client + JSON API | `form_with model:`; error di-render ulang dengan `status: :unprocessable_entity` |
| Optimistic update / daftar live | Response Turbo Stream (`turbo_stream.append/replace/remove`) |
| Update lewat WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` pada model (Action Cable) |
| Modal | `modal` daisyUI (`<dialog>`) yang dibuka oleh controller Stimulus, kontennya di `turbo-frame id="modal"` |
| Infinite scroll / "muat lebih banyak" | Turbo Frame dengan `loading="lazy"` untuk halaman berikutnya |
| Pencarian saat mengetik dengan debounce | Controller Stimulus yang men-submit form setelah 300 ms; hasilnya di Turbo Frame |
| Validasi di client (zod, yup) | Validasi ActiveModel, HTML5 `required`/`pattern`; class `validator` daisyUI |
| CSS modules / styled-components / class Bootstrap | Utility Tailwind + komponen daisyUI |
| Global store (Redux, Pinia, Context) | Server adalah store-nya; session untuk state per pengguna; outlet Stimulus untuk UI lintas controller |
| String i18n | `config/locales/*.yml` + `t(".key")` |
| Template server (Jinja, Thymeleaf, Blade, EJS, Razor, template Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, block/section -> `content_for` / `yield`, include -> partial |

## Komponen daisyUI yang bisa dipakai

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` dengan `fieldset` + `label` (daisyUI 5), `join` untuk tombol
berkelompok dan pagination, `stat` untuk dashboard, `steps` untuk wizard, `toast` untuk flash,
`skeleton` dan `loading` untuk frame lazy.

## Aturan

- URL yang sama, judul halaman yang sama (`content_for :title`), heading, label, teks tombol, kolom
  tabel, dan empty state yang sama dengan aplikasi asli: replay memeriksa teksnya.
- Form mengirim POST ke path yang sama dengan nama field yang sama kecuali ADR menyatakan lain;
  pertahankan atribut `name` agar case POST yang terekam tetap berfungsi.
- Render di server semua yang ditampilkan aplikasi asli saat pertama kali dimuat; hanya bagian yang
  memang lazy di aplikasi asli yang menjadi frame lazy.
- Aksesibilitas: `<button>`/`<a>` sungguhan, `<label for>`, `aria-live` pada target Turbo Stream,
  fokus dipindahkan ke dalam modal. Komponen daisyUI aksesibel jika Anda memakai elemen yang tepat.
- Tidak ada `<script>` inline. Perilaku ditaruh di `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), di-pin lewat importmap.
- System test (`bin/rails generate system_test`) untuk setiap alur yang punya perilaku JavaScript.
