---
title: "Frontend"
description: "React, Vue, Angular жана сервердик шаблондор ERB, Turbo, Stimulus жана daisyUI'га кантип туура келет."
---

# Frontend

Сервер HTML түзөт; Turbo аны SPA сыяктуу сездирет; Stimulus кичинекей жүрүм-турумдарды кошот; daisyUI компоненттерди берет. Replay барактарды көрүнгөн текст боюнча салыштырат, ошондуктан ар бир мазмун менен агымды сактаңыз; белгилөөнү өзүңүз тандайсыз.

## Даярдоо (көбүн front-door жасайт)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` жана `daisyui-theme.mjs` анын жанында турат (daisyUI релиздеринен жүктөлөт;
  Tailwind'дин өз алдынча CLI'си аларды Node'суз жүктөйт). View оңдогондо `bin/dev` (же `bin/rails tailwindcss:watch`) иштетиңиз.
- Тема: layout ичинде `<html data-theme="light">`; тема которгуч — `document.documentElement.dataset.theme` орнотуп, аны cookie'ге сактаган Stimulus controller.
- Layout: түп нусканын шилтемелери бар daisyUI `navbar` (же каптал навигация үчүн `drawer`),
  `container mx-auto p-4` бар `main`, `alert alert-success` / `alert-error` түрүндөгү flash билдирүүлөр.

## Туура келтирүү

| Түп нуска | Rails |
|---|---|
| Барак / маршрут компоненти (React, Vue, Angular, Svelte, Next.js барагы) | Controller action + `app/views/<resource>/<action>.html.erb` |
| Кайра колдонулуучу компонент (`<ProductCard>`) | Partial `_product_card.html.erb` (же логика менен кайталанса ViewComponent) |
| Props | Partial locals: `render "product_card", product: p` |
| Кардар router шилтемелери (`<Link>`, `router.push`) | `link_to` / `button_to`; SPA навигациясын Turbo Drive аткарат |
| UI гана абалы үчүн `useState` / `ref` (ачуу, өтмөк, которгуч) | `static values` жана `targets` бар Stimulus controller |
| Алып анан көрсөтүү (`useEffect(fetch)`, SWR, React Query) | Серверде көрсөтүү; кеч жүктөлгөн бөлүктөр `<turbo-frame src=... loading="lazy">` ичинде |
| Кардардан жөнөтүлгөн форма + JSON API | `form_with model:`; каталар `status: :unprocessable_entity` менен кайра көрсөтүлөт |
| Оптимисттик жаңыртуу / жандуу тизме | Turbo Stream жообу (`turbo_stream.append/replace/remove`) |
| WebSocket / polling жаңыртуулары | `turbo_stream_from @room` + модель үстүндөгү `broadcasts_to` (Action Cable) |
| Модалдык терезе | Stimulus controller ачкан daisyUI `modal` (`<dialog>`), мазмуну `turbo-frame id="modal"` ичинде |
| Чексиз сыдыруу / «көбүрөөк жүктөө» | Кийинки барак үчүн `loading="lazy"` бар Turbo Frame |
| Терүү учурунда кечиктирилген издөө | Форманы 300 мс кийин жөнөткөн Stimulus controller; натыйжалар Turbo Frame ичинде |
| Кардардагы валидация (zod, yup) | ActiveModel валидациялары, HTML5 `required`/`pattern`; daisyUI `validator` классы |
| CSS modules / styled-components / Bootstrap класстары | Tailwind утилиттери + daisyUI компоненттери |
| Глобалдык store (Redux, Pinia, Context) | Сервер — store; колдонуучу абалы үчүн session; controller ортосундагы UI үчүн Stimulus outlets |
| i18n саптары | `config/locales/*.yml` + `t(".key")` |
| Сервер шаблондору (Jinja, Thymeleaf, Blade, EJS, Razor, Go шаблондору) | ERB: `{{ x }}` -> `<%= x %>`, `{% for %}` -> `<% each do %>`, блоктор/секциялар -> `content_for` / `yield`, includes -> partial'дар |

## Колдонууга ылайыктуу daisyUI компоненттери

`btn` (`btn-primary`, `btn-ghost`, `btn-sm`), `card` (`card-body`, `card-title`, `card-actions`),
`navbar`, `menu`, `drawer`, `table` (`table-zebra`), `badge`, `alert`, `modal`, `tabs`, `dropdown`,
`input`/`select`/`textarea` жана `fieldset` + `label` (daisyUI 5), топтолгон баскычтар жана барактоо үчүн `join`,
дашборд үчүн `stat`, усталар үчүн `steps`, flash үчүн `toast`, кеч жүктөлгөн frame'дер үчүн `skeleton` жана
`loading`.

## Эрежелер

- Түп нускадагы URL, барак аталыштары (`content_for :title`), рубрикалар, энбелгилер, баскыч тексттери, таблица тилкелери жана бош абалдар бирдей болсун: replay текстти текшерет.
- ADR башкача дебесе, формалар бирдей талаа аттары менен ошол эле жолдорго жөнөтөт; жазылган POST учурлары иштеши үчүн `name` атрибуттарын сактаңыз.
- Түп нуска биринчи жүктөөдө көрсөткөн нерсенин баарын серверде түзүңүз; түп нускада кеч жүктөлгөн нерселер гана lazy frame болот.
- Жеткиликтүүлүк: чыныгы `<button>`/`<a>`, `<label for>`, Turbo Stream буталарында `aria-live`, фокус модалдык терезеге өтөт. Туура элемент колдонулса daisyUI компоненттери жеткиликтүү.
- Inline `<script>` болбосун. Жүрүм-турум `app/javascript/controllers/*_controller.js` ичинде
  (`bin/rails generate stimulus name`), importmap менен бекитилет.
- JavaScript жүрүм-туруму бар ар бир агым үчүн системалык тесттер (`bin/rails generate system_test`).
