---
title: "Frontend"
description: "React, Vue, Angular və server şablonlarının ERB, Turbo, Stimulus və daisyUI-yə uyğunluğu."
---

# Frontend

Server HTML-i yaradır; Turbo ona SPA hissi verir; Stimulus kiçik davranışları əlavə edir; daisyUI komponentləri təmin edir. Replay səhifələri görünən mətnə görə müqayisə edir, buna görə hər məzmun hissəsini və hər axını saxlayın; markup sizindir.

## Quraşdırma (front-door bunun çoxunu edir)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` və `daisyui-theme.mjs` onun yanında yerləşir (daisyUI buraxılışlarından yüklənir; Tailwind-in müstəqil CLI-si onları Node olmadan yükləyir). View-ları redaktə edərkən `bin/dev` (və ya `bin/rails tailwindcss:watch`) işlədin.
- Mövzu: layout-da `<html data-theme="light">`; mövzu dəyişdiricisi `document.documentElement.dataset.theme` təyin edən və onu cookie-də saxlayan Stimulus controller-dir.
- Layout: orijinalın keçidləri ilə daisyUI `navbar` (və ya yan naviqasiya üçün `drawer`), `container mx-auto p-4` ilə `main`, `alert alert-success` / `alert-error` kimi flash mesajları.

## Uyğunluq

| Orijinal | Rails |
|---|---|
| Səhifə / marşrut komponenti (React, Vue, Angular, Svelte, Next.js səhifəsi) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Təkrar istifadə edilən komponent (`<ProductCard>`) | `_product_card.html.erb` partial-ı (və ya məntiqlə təkrarlandıqda ViewComponent) |
| Props | Partial locals: `render "product_card", product: p` |
| Client router keçidləri (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA naviqasiyasını Turbo Drive edir |
| Yalnız UI vəziyyəti üçün `useState` / `ref` (açıq, tab, toggle) | `static values` və `targets` ilə Stimulus controller |
| Əvvəl fetch, sonra render (`useEffect(fetch)`, SWR, React Query) | Serverdə render edin; tənbəl hissələr `<turbo-frame src=... loading="lazy">` daxilində |
| Client tərəfində submit + JSON API olan forma | `form_with model:`; xətalar `status: :unprocessable_entity` ilə yenidən render edilir |
| Optimistic update / canlı siyahı | Turbo Stream cavabı (`turbo_stream.append/replace/remove`) |
| WebSocket / polling yeniləmələri | `turbo_stream_from @room` + modeldə `broadcasts_to` (Action Cable) |
| Modal | Stimulus controller-in açdığı daisyUI `modal` (`<dialog>`), məzmun `turbo-frame id="modal"` daxilində |
| Sonsuz scroll / "daha çox yüklə" | Növbəti səhifə üçün `loading="lazy"` ilə Turbo Frame |
| Gecikdirilmiş yazdıqca axtarış | Formanı 300 ms sonra göndərən Stimulus controller; nəticələr Turbo Frame daxilində |
| Client tərəfində doğrulama (zod, yup) | ActiveModel yoxlamaları, HTML5 `required`/`pattern`; daisyUI `validator` sinfi |
| CSS modules / styled-components / Bootstrap sinifləri | Tailwind utility-ləri + daisyUI komponentləri |
| Qlobal store (Redux, Pinia, Context) | Store serverdir; istifadəçi vəziyyəti üçün session; controller-lərarası UI üçün Stimulus outlets |
| i18n sətirləri | `config/locales/*.yml` + `t(".key")` |
| Server şablonları (Jinja, Thymeleaf, Blade, EJS, Razor, Go şablonları) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, blocks/sections -> `content_for` / `yield`, includes -> partial-lar |

## İstifadə oluna bilən daisyUI komponentləri

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`fieldset` + `label` ilə `input`/`select`/`textarea` (daisyUI 5), qruplaşdırılmış düymələr və səhifələmə üçün `join`, dashboard-lar üçün `stat`, wizard-lar üçün `steps`, flash üçün `toast`, tənbəl frame-lər üçün `skeleton` və `loading`.

## Qaydalar

- Orijinalla eyni URL-lər, səhifə başlıqları (`content_for :title`), başlıqlar, etiketlər, düymə mətnləri, cədvəl sütunları və boş vəziyyətlər: replay mətni yoxlayır.
- ADR başqa cür göstərmirsə, formalar eyni sahə adları ilə eyni yollara POST göndərir; qeydə alınmış POST halları işləməyə davam etsin deyə `name` atributlarını saxlayın.
- Orijinalın ilk yüklənmədə göstərdiyi hər şeyi serverdə render edin; yalnız orijinalda tənbəl yüklənənlər tənbəl frame olur.
- Əlçatanlıq: həqiqi `<button>`/`<a>`, `<label for>`, Turbo Stream hədəflərində `aria-live`, fokusun modallara keçirilməsi. Düzgün element istifadə edildikdə daisyUI komponentləri əlçatandır.
- Inline `<script>` yoxdur. Davranış `app/javascript/controllers/*_controller.js` daxilindədir (`bin/rails generate stimulus name`), importmap ilə pin edilir.
- JavaScript davranışı olan hər axın üçün sistem testləri (`bin/rails generate system_test`).
