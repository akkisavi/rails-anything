---
title: "Frontend"
description: "React, Vue, Angular va server shablonlari ERB, Turbo, Stimulus va daisyUI'ga qanday moslanadi."
---

# Frontend

Server HTML'ni render qiladi; Turbo unga SPA hissini beradi; Stimulus kichik xatti-harakatlarni qo'shadi; daisyUI komponentlarni taqdim etadi. Replay sahifalarni ko'rinadigan matn bo'yicha solishtiradi, shuning uchun barcha kontent va jarayonlarni saqlang; belgilashni o'zingiz tanlaysiz.

## Sozlash (front-door ko'p qismini bajaradi)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` va `daisyui-theme.mjs` uning yonida joylashadi (daisyUI relizlaridan yuklab olinadi; Tailwind'ning mustaqil CLI'si ularni Node'siz yuklaydi). View'larni tahrirlashda `bin/dev` (yoki `bin/rails tailwindcss:watch`) ishlating.
- Mavzu: layout'da `<html data-theme="light">`; mavzu almashtirgich `document.documentElement.dataset.theme`ni o'rnatib, cookie'da saqlaydigan Stimulus controlleridir.
- Layout: asl havolalar bilan daisyUI `navbar` (yoki yon navigatsiya uchun `drawer`), `container mx-auto p-4` bilan `main`, flash xabarlar uchun `alert alert-success` / `alert-error`.

## Moslashtirish

| Asl | Rails |
|---|---|
| Sahifa / route komponenti (React, Vue, Angular, Svelte, Next.js sahifasi) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Qayta ishlatiladigan komponent (`<ProductCard>`) | Partial `_product_card.html.erb` (yoki mantiq bilan takrorlanganda ViewComponent) |
| Props | Partial local'lari: `render "product_card", product: p` |
| Klient router havolalari (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA navigatsiyasini Turbo Drive bajaradi |
| Faqat UI holati uchun `useState` / `ref` (ochiq, tab, toggle) | `static values` va `targets` bilan Stimulus controller |
| Yuklab olib render qilish (`useEffect(fetch)`, SWR, React Query) | Serverda render qilish; kech yuklanadigan qismlar `<turbo-frame src=... loading="lazy">` ichida |
| Klientda yuboriladigan forma + JSON API | `form_with model:`; xatolar `status: :unprocessable_entity` bilan qayta render qilinadi |
| Optimistik yangilash / jonli ro'yxat | Turbo Stream javobi (`turbo_stream.append/replace/remove`) |
| WebSocket / polling yangilanishlari | `turbo_stream_from @room` + modelda `broadcasts_to` (Action Cable) |
| Modal | Stimulus controller ochadigan daisyUI `modal` (`<dialog>`), kontent `turbo-frame id="modal"` ichida |
| Cheksiz aylantirish / "ko'proq yuklash" | Keyingi sahifa uchun `loading="lazy"` bilan Turbo Frame |
| Debounce qilingan yozish davomida qidirish | 300 ms keyin formani yuboradigan Stimulus controller; natijalar Turbo Frame'da |
| Klient tomon validatsiyasi (zod, yup) | ActiveModel validatsiyalari, HTML5 `required`/`pattern`; daisyUI `validator` klassi |
| CSS module / styled-components / Bootstrap klasslari | Tailwind utilitalari + daisyUI komponentlari |
| Global store (Redux, Pinia, Context) | Server store vazifasini bajaradi; foydalanuvchi holati uchun session; controllerlararo UI uchun Stimulus outlet'lar |
| i18n satrlari | `config/locales/*.yml` + `t(".key")` |
| Server shablonlari (Jinja, Thymeleaf, Blade, EJS, Razor, Go templates) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, blok/bo'limlar -> `content_for` / `yield`, include'lar -> partial'lar |

## Ishlatish mumkin bo'lgan daisyUI komponentlari

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`), `navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`, `fieldset` + `label` bilan `input`/`select`/`textarea` (daisyUI 5), guruhlangan tugmalar va sahifalash uchun `join`, dashboard uchun `stat`, wizard uchun `steps`, flash uchun `toast`, kech yuklangan frame'lar uchun `skeleton` va `loading`.

## Qoidalar

- Asl ilovadagi URL'lar, sahifa sarlavhalari (`content_for :title`), heading, yorliq, tugma matni, jadval ustunlari va bo'sh holatlar bir xil bo'lsin: replay matnni tekshiradi.
- ADR boshqacha demasa, formalar ayni yo'llarga ayni maydon nomlari bilan yuboriladi; yozilgan POST holatlari ishlashi uchun `name` atributlarini saqlang.
- Asl ilova birinchi yuklashda ko'rsatgan hamma narsani serverda render qiling; faqat unda kech yuklangan qismlar lazy frame bo'ladi.
- Accessibility: haqiqiy `<button>`/`<a>`, `<label for>`, Turbo Stream target'larida `aria-live`, fokus modallarga o'tkaziladi. To'g'ri element ishlatilganda daisyUI komponentlaridan foydalanish qulay.
- Inline `<script>` yo'q. Xatti-harakat `app/javascript/controllers/*_controller.js` (`bin/rails generate stimulus name`) ichida, importmap orqali biriktiriladi.
- JavaScript xatti-harakati bor har bir jarayon uchun system testlar (`bin/rails generate system_test`).
