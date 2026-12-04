---
title: "پورت یک اپ کامل"
description: "از اپ اصلی تا یک اپ مستقل Rails 8، در حال اجرا در هر گام."
---

# پورت یک اپ کامل

هدف: یک اپ مستقل Rails 8 (Hotwire، Tailwind، daisyUI) که همان کاری را می‌کند که نسخهٔ اصلی انجام می‌دهد،
و نسخهٔ اصلی فقط به‌عنوان مرجع نگه داشته می‌شود. اپ در هر گام قابل اجرا می‌ماند:

1. **پرسش و پاسخ**: هر تصمیمی که پورت به آن وابسته است با شما نهایی می‌شود و به‌صورت یک ADR در
   `rails/port/DECISIONS.md` نوشته می‌شود.
2. **ضبط** کل اپ از طریق HTTP یا CLI: [ضبط و بازپخش](/fa/docs/whole-apps/record-replay).
3. **Front door**: Rails نقطهٔ ورود را در اختیار می‌گیرد و آنچه هنوز پورت نشده را proxy می‌کند:
   [Front door و wire](/fa/docs/whole-apps/front-door).
4. **پورت route به route**، از پایین‌ترین wave، با بازپخش بعد از هر کدام.
5. **Lift** وقتی دیگر هیچ چیز fallback نمی‌شود: [Lift و cut-over](/fa/docs/whole-apps/lift).

## تصمیم‌ها

- **شکل و دامنه**: کدام نقطه‌های ورود، همهٔ قابلیت‌ها یا حذف قابلیت‌های مرده، بخش‌های admin، APIها.
- **فرانت‌اند**: بازسازی هر صفحه با ERB + Turbo + Stimulus + daisyUI (پیش‌فرض)؛ کدام پوسته.
- **معیار هم‌ارزی**: JSON دقیق (پیش‌فرض)؛ HTML با متن قابل‌مشاهده (پیش‌فرض)، فقط status، یا دقیق.
- **داده**: اول همان دیتابیس و جدول‌ها، یا یک schema جدید همراه با مهاجرت داده.
- **احراز هویت و sessionها**: فرمت hash رمز عبور، cookieها و توکن‌های API که باید همچنان کار کنند.
- **سازگاری**: URLها، نام فیلدهای JSON، status codeها، متغیرهای محیطی، آپلودها، webhookها، ایمیل‌ها.
- **کارهای پس‌زمینه و realtime**: Active Job روی Solid Queue؛ Action Cable / Turbo Streams.
- **checkpointها و cut-over**: کِی برای تأیید شما متوقف شود، و مقصد deploy.

## نقشه

پورت یک اپ کامل بیش از یک session طول می‌کشد، پس `rails/port/MAP.md` آن را بین sessionها منتقل می‌کند: هدف،
فهرستی از ADRها، هر route و unit با وضعیتش (`open`، `claimed`، `done`)، پرسش‌های باز
و آنچه خارج از دامنه است. `rails-anything app status <repo> --write` فایل
`rails/port/PORT_MAP.md` را از روی آنچه اندازه‌گیری شده تولید می‌کند.
