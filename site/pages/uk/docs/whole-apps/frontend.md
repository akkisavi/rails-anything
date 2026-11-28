---
title: "Фронтенд"
description: "Як React, Vue, Angular і серверні шаблони відображаються на ERB, Turbo, Stimulus і daisyUI."
---

# Фронтенд

Сервер рендерить HTML; Turbo робить так, що це відчувається як SPA; Stimulus додає дрібну поведінку;
daisyUI дає компоненти. Відтворення порівнює сторінки за видимим текстом, тож зберігайте кожен
фрагмент вмісту і кожен сценарій; розмітка — на ваш розсуд.

## Налаштування (більшу частину робить front-door)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` і `daisyui-theme.mjs` лежать поруч (завантажені з релізів daisyUI;
  standalone CLI Tailwind завантажує їх без Node). Запускайте `bin/dev` (або `bin/rails tailwindcss:watch`),
  поки редагуєте представлення.
- Тема: `<html data-theme="light">` у лейауті; перемикач теми — це контролер Stimulus, який
  встановлює `document.documentElement.dataset.theme` і зберігає її в cookie.
- Лейаут: daisyUI `navbar` (або `drawer` для бічної навігації) з посиланнями оригіналу, `main`
  з `container mx-auto p-4`, flash-повідомлення як `alert alert-success` / `alert-error`.

## Відповідності

| Оригінал | Rails |
|---|---|
| Компонент сторінки / маршруту (React, Vue, Angular, Svelte, сторінка Next.js) | Дія контролера + `app/views/<resource>/<action>.html.erb` |
| Повторно використовуваний компонент (`<ProductCard>`) | Partial `_product_card.html.erb` (або ViewComponent, коли він повторюється разом із логікою) |
| Props | Локальні змінні partial: `render "product_card", product: p` |
| Посилання клієнтського роутера (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA-навігацію робить Turbo Drive |
| `useState` / `ref` для стану лише UI (відкрито, вкладка, перемикач) | Контролер Stimulus зі `static values` і `targets` |
| Завантажити й відрендерити (`useEffect(fetch)`, SWR, React Query) | Рендеринг на сервері; ліниві частини в `<turbo-frame src=... loading="lazy">` |
| Форма з відправкою на клієнті + JSON API | `form_with model:`; помилки рендеряться знову зі `status: :unprocessable_entity` |
| Оптимістичне оновлення / живий список | Відповідь Turbo Stream (`turbo_stream.append/replace/remove`) |
| Оновлення через WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` у моделі (Action Cable) |
| Модальне вікно | daisyUI `modal` (`<dialog>`), що відкривається контролером Stimulus, вміст у `turbo-frame id="modal"` |
| Нескінченна прокрутка / "завантажити ще" | Turbo Frame з `loading="lazy"` для наступної сторінки |
| Пошук під час введення з debounce | Контролер Stimulus, що відправляє форму через 300 мс; результати в Turbo Frame |
| Валідація на клієнті (zod, yup) | Валідації ActiveModel, HTML5 `required`/`pattern`; клас daisyUI `validator` |
| CSS modules / styled-components / класи Bootstrap | Утиліти Tailwind + компоненти daisyUI |
| Глобальне сховище (Redux, Pinia, Context) | Сховище — це сервер; сесія для стану користувача; Stimulus outlets для UI між контролерами |
| Рядки i18n | `config/locales/*.yml` + `t(".key")` |
| Серверні шаблони (Jinja, Thymeleaf, Blade, EJS, Razor, шаблони Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, блоки/секції -> `content_for` / `yield`, включення -> partials |

## Компоненти daisyUI, до яких варто звертатися

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` з `fieldset` + `label` (daisyUI 5), `join` для згрупованих кнопок і
пагінації, `stat` для дашбордів, `steps` для майстрів, `toast` для flash, `skeleton` і
`loading` для лінивих фреймів.

## Правила

- Ті самі URL, ті самі заголовки сторінок (`content_for :title`), ті самі заголовки, підписи, текст
  кнопок, стовпці таблиць і порожні стани, що й в оригіналі: відтворення перевіряє текст.
- Форми надсилаються на ті самі шляхи з тими самими іменами полів, якщо ADR не каже інакше; зберігайте
  атрибути `name`, щоб записані POST-кейси й далі працювали.
- Рендеріть на сервері все, що оригінал показував під час першого завантаження; лінивими фреймами
  стають лише ті частини, що були лінивими в оригіналі.
- Доступність: справжні `<button>`/`<a>`, `<label for>`, `aria-live` на цілях Turbo Stream,
  перенесення фокусу в модальні вікна. Компоненти daisyUI доступні, якщо використовувати правильний
  елемент.
- Жодних inline `<script>`. Поведінка живе в `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`), підключених через importmap.
- Системні тести (`bin/rails generate system_test`) для кожного сценарію з поведінкою на JavaScript.
