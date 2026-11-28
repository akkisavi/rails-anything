---
title: "Фронтенд"
description: "Как React, Vue, Angular и серверные шаблоны переносятся на ERB, Turbo, Stimulus и daisyUI."
---

# Фронтенд

Сервер рендерит HTML; Turbo делает так, чтобы это ощущалось как SPA; Stimulus добавляет небольшие
элементы поведения; daisyUI даёт компоненты. Воспроизведение сравнивает страницы по видимому тексту,
поэтому сохраняйте весь контент и все сценарии; разметка — на ваше усмотрение.

## Настройка (большую часть делает front-door)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` и `daisyui-theme.mjs` лежат рядом с ним (скачиваются из релизов daisyUI;
  standalone CLI Tailwind загружает их без Node). Запускайте `bin/dev` (или `bin/rails tailwindcss:watch`),
  пока редактируете представления.
- Тема: `<html data-theme="light">` в layout; переключатель темы — это Stimulus-контроллер, который
  устанавливает `document.documentElement.dataset.theme` и сохраняет значение в cookie.
- Layout: daisyUI `navbar` (или `drawer` для боковой навигации) со ссылками оригинала, `main`
  с `container mx-auto p-4`, flash-сообщения в виде `alert alert-success` / `alert-error`.

## Соответствие

| Оригинал | Rails |
|---|---|
| Компонент страницы / маршрута (React, Vue, Angular, Svelte, страница Next.js) | Действие контроллера + `app/views/<resource>/<action>.html.erb` |
| Переиспользуемый компонент (`<ProductCard>`) | Partial `_product_card.html.erb` (или ViewComponent, когда он повторяется вместе с логикой) |
| Props | Локальные переменные partial: `render "product_card", product: p` |
| Ссылки клиентского роутера (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA-навигацию берёт на себя Turbo Drive |
| `useState` / `ref` для состояния только UI (открыто, вкладка, переключатель) | Stimulus-контроллер со `static values` и `targets` |
| Загрузка, затем рендер (`useEffect(fetch)`, SWR, React Query) | Рендер на сервере; ленивые части в `<turbo-frame src=... loading="lazy">` |
| Форма с отправкой на клиенте + JSON API | `form_with model:`; ошибки перерисовываются с `status: :unprocessable_entity` |
| Оптимистичное обновление / живой список | Ответ Turbo Stream (`turbo_stream.append/replace/remove`) |
| Обновления через WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` в модели (Action Cable) |
| Модальное окно | daisyUI `modal` (`<dialog>`), открываемый Stimulus-контроллером, содержимое в `turbo-frame id="modal"` |
| Бесконечная прокрутка / «загрузить ещё» | Turbo Frame с `loading="lazy"` для следующей страницы |
| Поиск по мере ввода с debounce | Stimulus-контроллер, который отправляет форму через 300 мс; результаты в Turbo Frame |
| Валидация на клиенте (zod, yup) | Валидации ActiveModel, HTML5 `required`/`pattern`; класс daisyUI `validator` |
| CSS modules / styled-components / классы Bootstrap | Утилиты Tailwind + компоненты daisyUI |
| Глобальное хранилище (Redux, Pinia, Context) | Хранилище — это сервер; сессия для состояния пользователя; Stimulus outlets для UI между контроллерами |
| Строки i18n | `config/locales/*.yml` + `t(".key")` |
| Серверные шаблоны (Jinja, Thymeleaf, Blade, EJS, Razor, шаблоны Go) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, блоки/секции -> `content_for` / `yield`, include -> partials |

## Какие компоненты daisyUI использовать

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` с `fieldset` + `label` (daisyUI 5), `join` для групп кнопок и
пагинации, `stat` для дашбордов, `steps` для мастеров, `toast` для flash, `skeleton` и
`loading` для ленивых фреймов.

## Правила

- Те же URL, те же заголовки страниц (`content_for :title`), те же заголовки, подписи, тексты кнопок,
  столбцы таблиц и пустые состояния, что и в оригинале: воспроизведение проверяет текст.
- Формы отправляются на те же пути с теми же именами полей, если ADR не говорит иное; сохраняйте
  атрибуты `name`, чтобы записанные POST-кейсы продолжали работать.
- Рендерите на сервере всё, что оригинал показывал при первой загрузке; ленивыми фреймами становится
  только то, что было ленивым в оригинале.
- Доступность: настоящие `<button>`/`<a>`, `<label for>`, `aria-live` на целях Turbo Stream,
  перенос фокуса в модальные окна. Компоненты daisyUI доступны, если использовать правильный элемент.
- Никаких inline `<script>`. Поведение размещается в `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`) и подключается через importmap.
- Системные тесты (`bin/rails generate system_test`) для каждого сценария с поведением на JavaScript.
