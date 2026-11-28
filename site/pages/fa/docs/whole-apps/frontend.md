---
title: "فرانت‌اند"
description: "نگاشت React، Vue، Angular و templateهای سمت سرور به ERB، Turbo، Stimulus و daisyUI."
---

# فرانت‌اند

سرور HTML را رندر می‌کند؛ Turbo حس یک SPA را می‌دهد؛ Stimulus رفتارهای کوچک را اضافه می‌کند؛
daisyUI کامپوننت‌ها را فراهم می‌کند. بازپخش صفحه‌ها را با متن قابل‌مشاهده مقایسه می‌کند، پس همهٔ
محتوا و همهٔ flowها را حفظ کنید؛ markup در اختیار شماست.

## راه‌اندازی (بیشترش را front-door انجام می‌دهد)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` و `daisyui-theme.mjs` کنار آن قرار دارند (دانلودشده از releaseهای daisyUI؛
  CLI مستقل Tailwind بدون Node آن‌ها را بارگذاری می‌کند). هنگام ویرایش viewها `bin/dev` (یا `bin/rails tailwindcss:watch`)
  را اجرا کنید.
- پوسته: `<html data-theme="light">` در layout؛ تعویض‌کنندهٔ پوسته یک کنترلر Stimulus است که
  `document.documentElement.dataset.theme` را تنظیم می‌کند و آن را در یک cookie ذخیره می‌کند.
- Layout: `navbar` از daisyUI (یا `drawer` برای ناوبری کناری) با لینک‌های نسخهٔ اصلی، `main`
  با `container mx-auto p-4`، و پیام‌های flash به‌صورت `alert alert-success` / `alert-error`.

## نگاشت

| نسخهٔ اصلی | Rails |
|---|---|
| کامپوننت صفحه / route (صفحهٔ React، Vue، Angular، Svelte، Next.js) | action کنترلر + `app/views/<resource>/<action>.html.erb` |
| کامپوننت قابل‌استفادهٔ مجدد (`<ProductCard>`) | partial `_product_card.html.erb` (یا یک ViewComponent وقتی همراه با منطق تکرار شود) |
| Props | متغیرهای محلی partial: `render "product_card", product: p` |
| لینک‌های router سمت کلاینت (`<Link>`، `router.push`) | `link_to` / `button_to`؛ Turbo Drive ناوبری SPA را انجام می‌دهد |
| `useState` / `ref` برای state فقط مربوط به UI (باز بودن، تب، toggle) | کنترلر Stimulus با `static values` و `targets` |
| fetch و سپس رندر (`useEffect(fetch)`، SWR، React Query) | رندر در سرور؛ بخش‌های lazy در `<turbo-frame src=... loading="lazy">` |
| فرم با submit سمت کلاینت + API از نوع JSON | `form_with model:`؛ خطاها با `status: :unprocessable_entity` دوباره رندر می‌شوند |
| به‌روزرسانی خوش‌بینانه / فهرست زنده | پاسخ Turbo Stream (`turbo_stream.append/replace/remove`) |
| به‌روزرسانی با WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` روی model (Action Cable) |
| Modal | `modal` از daisyUI (`<dialog>`) که با یک کنترلر Stimulus باز می‌شود، محتوا در یک `turbo-frame id="modal"` |
| اسکرول بی‌پایان / «بارگذاری بیشتر» | Turbo Frame با `loading="lazy"` برای صفحهٔ بعد |
| جست‌وجوی هم‌زمان با تایپ با debounce | کنترلر Stimulus که فرم را بعد از 300 میلی‌ثانیه submit می‌کند؛ نتیجه‌ها در یک Turbo Frame |
| اعتبارسنجی سمت کلاینت (zod، yup) | validationهای ActiveModel، `required`/`pattern` در HTML5؛ کلاس `validator` از daisyUI |
| CSS modules / styled-components / کلاس‌های Bootstrap | utilityهای Tailwind + کامپوننت‌های daisyUI |
| store سراسری (Redux، Pinia، Context) | سرور همان store است؛ session برای state هر کاربر؛ outletهای Stimulus برای UI بین کنترلرها |
| رشته‌های i18n | `config/locales/*.yml` + `t(".key")` |
| templateهای سمت سرور (Jinja، Thymeleaf، Blade، EJS، Razor، templateهای Go) | ERB: `{{ x }}` -> `<%= x %>`، `{% for %}` -> `<% each do %>`، blockها/sectionها -> `content_for` / `yield`، includeها -> partialها |

## کامپوننت‌های daisyUI که به کارتان می‌آیند

`btn` (`btn-primary`، `btn-ghost`، `btn-sm`)، `card` (`card-body`، `card-title`، `card-actions`)،
`navbar`، `menu`، `drawer`، `table` (`table-zebra`)، `badge`، `alert`، `modal`، `tabs`، `dropdown`،
`input`/`select`/`textarea` همراه با `fieldset` + `label` (daisyUI 5)، `join` برای دکمه‌های گروهی و
صفحه‌بندی، `stat` برای داشبوردها، `steps` برای wizardها، `toast` برای flash، و `skeleton` و
`loading` برای frameهای lazy.

## قواعد

- همان URLها، همان عنوان صفحه‌ها (`content_for :title`)، همان headingها، labelها، متن دکمه‌ها، ستون‌های
  جدول و حالت‌های خالی نسخهٔ اصلی: بازپخش متن را بررسی می‌کند.
- فرم‌ها به همان pathها و با همان نام فیلدها post می‌شوند، مگر اینکه یک ADR چیز دیگری بگوید؛ attributeهای
  `name` را نگه دارید تا caseهای POST ضبط‌شده همچنان کار کنند.
- هر چیزی را که نسخهٔ اصلی در بارگذاری اول نشان می‌داد در سرور رندر کنید؛ فقط چیزهایی که در
  نسخهٔ اصلی lazy بودند به frameهای lazy تبدیل می‌شوند.
- دسترس‌پذیری: `<button>`/`<a>` واقعی، `<label for>`، `aria-live` روی targetهای Turbo Stream،
  و انتقال focus به داخل modalها. کامپوننت‌های daisyUI وقتی از عنصر درست استفاده کنید دسترس‌پذیرند.
- بدون `<script>` درون‌خطی. رفتار در `app/javascript/controllers/*_controller.js` قرار می‌گیرد
  (`bin/rails generate stimulus name`)، که با importmap پین می‌شود.
- system test (`bin/rails generate system_test`) برای هر flow که رفتار JavaScript دارد.
