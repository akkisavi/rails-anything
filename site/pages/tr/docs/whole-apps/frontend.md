---
title: "Frontend"
description: "React, Vue, Angular ve sunucu template'leri ERB, Turbo, Stimulus ve daisyUI'a nasıl eşlenir."
---

# Frontend

HTML'i sunucu render eder; Turbo ona SPA hissi verir; Stimulus küçük davranışları ekler; daisyUI
component'leri sağlar. Replay sayfaları görünen metne göre karşılaştırır; bu yüzden her içerik
parçasını ve her akışı koru, markup ise sana kalmış.

## Kurulum (çoğunu front-door yapar)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` ve `daisyui-theme.mjs` onun yanında durur (daisyUI release'lerinden indirilir;
  Tailwind'in standalone CLI'ı bunları Node olmadan yükler). View'ları düzenlerken `bin/dev`
  (ya da `bin/rails tailwindcss:watch`) çalıştır.
- Tema: layout'ta `<html data-theme="light">`; tema değiştirici,
  `document.documentElement.dataset.theme` değerini ayarlayıp bir cookie'de saklayan bir Stimulus
  controller'ıdır.
- Layout: orijinalin linkleriyle daisyUI `navbar` (ya da yan navigasyon için `drawer`),
  `container mx-auto p-4` ile `main`, `alert alert-success` / `alert-error` olarak flash mesajları.

## Eşleme

| Orijinal | Rails |
|---|---|
| Sayfa / route component'i (React, Vue, Angular, Svelte, Next.js sayfası) | Controller action'ı + `app/views/<resource>/<action>.html.erb` |
| Yeniden kullanılabilir component (`<ProductCard>`) | Partial `_product_card.html.erb` (ya da mantıkla birlikte tekrarlandığında bir ViewComponent) |
| Props | Partial local'leri: `render "product_card", product: p` |
| İstemci router linkleri (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA navigasyonunu Turbo Drive yapar |
| Yalnızca UI state'i için `useState` / `ref` (açık, sekme, toggle) | `static values` ve `targets` içeren Stimulus controller'ı |
| Önce fetch, sonra render (`useEffect(fetch)`, SWR, React Query) | Sunucuda render et; lazy kısımlar `<turbo-frame src=... loading="lazy">` içinde |
| İstemci tarafı submit + JSON API içeren form | `form_with model:`; hatalar `status: :unprocessable_entity` ile yeniden render edilir |
| Optimistic update / canlı liste | Turbo Stream yanıtı (`turbo_stream.append/replace/remove`) |
| WebSocket / polling güncellemeleri | Model üzerinde `turbo_stream_from @room` + `broadcasts_to` (Action Cable) |
| Modal | Bir Stimulus controller'ının açtığı daisyUI `modal` (`<dialog>`), içerik bir `turbo-frame id="modal"` içinde |
| Sonsuz kaydırma / "daha fazla yükle" | Sonraki sayfa için `loading="lazy"` içeren Turbo Frame |
| Debounce'lu yazarken arama | Formu 300 ms sonra submit eden Stimulus controller'ı; sonuçlar bir Turbo Frame içinde |
| İstemci tarafı validasyon (zod, yup) | ActiveModel validasyonları, HTML5 `required`/`pattern`; daisyUI `validator` class'ı |
| CSS modules / styled-components / Bootstrap class'ları | Tailwind utility'leri + daisyUI component'leri |
| Global store (Redux, Pinia, Context) | Store sunucunun kendisidir; kullanıcı başına state için session; controller'lar arası UI için Stimulus outlet'leri |
| i18n metinleri | `config/locales/*.yml` + `t(".key")` |
| Sunucu template'leri (Jinja, Thymeleaf, Blade, EJS, Razor, Go template'leri) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, block'lar/section'lar -> `content_for` / `yield`, include'lar -> partial'lar |

## Başvurabileceğin daisyUI component'leri

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`fieldset` + `label` ile `input`/`select`/`textarea` (daisyUI 5), gruplanmış butonlar ve
sayfalama için `join`, dashboard'lar için `stat`, sihirbazlar için `steps`, flash için `toast`,
lazy frame'ler için `skeleton` ve `loading`.

## Kurallar

- Orijinaldekiyle aynı URL'ler, aynı sayfa başlıkları (`content_for :title`), aynı başlıklar,
  etiketler, buton metinleri, tablo sütunları ve boş durumlar: replay metni kontrol eder.
- Bir ADR aksini söylemedikçe formlar aynı path'lere aynı alan adlarıyla post eder; kaydedilen
  POST vakalarının çalışmaya devam etmesi için `name` attribute'larını koru.
- Orijinalin ilk yüklemede gösterdiği her şeyi sunucuda render et; yalnızca orijinalde lazy olan
  şeyler lazy frame'e dönüşür.
- Erişilebilirlik: gerçek `<button>`/`<a>`, `<label for>`, Turbo Stream hedeflerinde `aria-live`,
  modal'lara taşınan focus. Doğru elementi kullandığında daisyUI component'leri erişilebilirdir.
- Inline `<script>` yok. Davranış, importmap ile pin'lenmiş
  `app/javascript/controllers/*_controller.js` dosyalarına gider
  (`bin/rails generate stimulus name`).
- JavaScript davranışı olan her akış için system test'leri (`bin/rails generate system_test`).
