---
title: "الواجهة الأمامية"
description: "كيف تُقابَل React وVue وAngular وقوالب الخادم بـ ERB وTurbo وStimulus وdaisyUI."
---

# الواجهة الأمامية

يعرض الخادم HTML؛ ويجعل Turbo التجربة تبدو كـ SPA؛ ويضيف Stimulus السلوكيات الصغيرة؛ ويوفّر
daisyUI المكوّنات. تقارن إعادة التشغيل الصفحات بنصها المرئي، لذا حافظ على كل جزء من المحتوى وكل
تدفّق؛ أما الـ markup فهو لك.

## الإعداد (يتولّى front-door معظمه)

- `app/assets/tailwind/application.css`:
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  يوجد `daisyui.mjs` و`daisyui-theme.mjs` بجانبه (يُنزَّلان من إصدارات daisyUI؛ وتحمّلهما
  أداة Tailwind CLI المستقلة من دون Node). شغّل `bin/dev` (أو `bin/rails tailwindcss:watch`)
  أثناء تعديل الـ views.
- المظهر: `<html data-theme="light">` في الـ layout؛ ومبدّل المظهر هو Stimulus controller
  يضبط `document.documentElement.dataset.theme` ويخزّنه في cookie.
- الـ Layout: مكوّن daisyUI `navbar` (أو `drawer` للتنقل الجانبي) مع روابط الأصل، و`main`
  مع `container mx-auto p-4`، ورسائل الـ flash على شكل `alert alert-success` / `alert-error`.

## المقابلة

| الأصل | Rails |
|---|---|
| مكوّن صفحة / مسار (React أو Vue أو Angular أو Svelte أو صفحة Next.js) | إجراء controller + `app/views/<resource>/<action>.html.erb` |
| مكوّن قابل لإعادة الاستخدام (`<ProductCard>`) | Partial باسم `_product_card.html.erb` (أو ViewComponent عندما يتكرر مع منطق) |
| الـ Props | متغيرات محلية للـ partial: `render "product_card", product: p` |
| روابط موجّه العميل (`<Link>`، `router.push`) | `link_to` / `button_to`؛ ويتولّى Turbo Drive التنقل بأسلوب SPA |
| `useState` / `ref` لحالة الواجهة فقط (مفتوح، تبويب، تبديل) | Stimulus controller مع `static values` و`targets` |
| الجلب ثم العرض (`useEffect(fetch)`، SWR، React Query) | اعرض على الخادم؛ والأجزاء الكسولة في `<turbo-frame src=... loading="lazy">` |
| نموذج بإرسال من جهة العميل + JSON API | `form_with model:`؛ وتُعاد عرض الأخطاء مع `status: :unprocessable_entity` |
| تحديث متفائل / قائمة حية | استجابة Turbo Stream (`turbo_stream.append/replace/remove`) |
| تحديثات WebSocket / polling | `turbo_stream_from @room` + `broadcasts_to` على النموذج (Action Cable) |
| نافذة منبثقة (Modal) | مكوّن daisyUI `modal` (`<dialog>`) يفتحه Stimulus controller، والمحتوى في `turbo-frame id="modal"` |
| تمرير لا نهائي / "تحميل المزيد" | Turbo Frame مع `loading="lazy"` للصفحة التالية |
| بحث أثناء الكتابة مع debounce | Stimulus controller يرسل النموذج بعد 300 ms؛ والنتائج في Turbo Frame |
| التحقق من جهة العميل (zod، yup) | تحققات ActiveModel، و`required`/`pattern` في HTML5؛ وclass الـ `validator` في daisyUI |
| CSS modules / styled-components / classes الخاصة بـ Bootstrap | أدوات Tailwind + مكوّنات daisyUI |
| المخزن العام (Redux، Pinia، Context) | الخادم هو المخزن؛ والـ session للحالة الخاصة بكل مستخدم؛ وStimulus outlets للواجهة المشتركة بين الـ controllers |
| نصوص i18n | `config/locales/*.yml` + `t(".key")` |
| قوالب الخادم (Jinja، Thymeleaf، Blade، EJS، Razor، قوالب Go) | ERB: `{{ x }}` -> `<%= x %>`، `{% for %}` -> `<% each do %>`، الـ blocks/sections -> `content_for` / `yield`، الـ includes -> partials |

## مكوّنات daisyUI التي تُستخدم

`btn` (`btn-primary`، `btn-ghost`، `btn-sm`)، و`card` (`card-body`، `card-title`، `card-actions`)،
و`navbar`، و`menu`، و`drawer`، و`table` (`table-zebra`)، و`badge`، و`alert`، و`modal`، و`tabs`، و`dropdown`،
و`input`/`select`/`textarea` مع `fieldset` + `label` (daisyUI 5)، و`join` للأزرار المجمّعة وترقيم
الصفحات، و`stat` للوحات المعلومات، و`steps` للمعالجات المتعددة الخطوات، و`toast` لرسائل الـ flash، و`skeleton`
و`loading` للإطارات الكسولة.

## القواعد

- عناوين URL نفسها، وعناوين الصفحات نفسها (`content_for :title`)، والعناوين والتسميات ونصوص الأزرار
  وأعمدة الجداول والحالات الفارغة نفسها كما في الأصل: إعادة التشغيل تفحص النص.
- ترسل النماذج إلى الـ paths نفسها بأسماء الحقول نفسها ما لم ينص ADR على غير ذلك؛ حافظ على
  سمات `name` لكي تظل حالات POST المسجَّلة تعمل.
- اعرض على الخادم كل ما كان الأصل يعرضه عند التحميل الأول؛ فقط ما كان كسولًا في الأصل
  يصبح إطارات كسولة.
- إمكانية الوصول: استخدم `<button>`/`<a>` حقيقية، و`<label for>`، و`aria-live` على أهداف Turbo Stream،
  ونقل التركيز إلى النوافذ المنبثقة. مكوّنات daisyUI قابلة للوصول عندما تستخدم العنصر الصحيح.
- لا `<script>` مضمّنًا. يوضع السلوك في `app/javascript/controllers/*_controller.js`
  (`bin/rails generate stimulus name`)، ويُثبَّت عبر importmap.
- اختبارات النظام (`bin/rails generate system_test`) لكل تدفّق فيه سلوك JavaScript.
