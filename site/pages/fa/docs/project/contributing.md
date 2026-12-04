---
title: "مشارکت"
description: "چطور در Rails Anything مشارکت کنیم."
---

# مشارکت

از issueها و pull requestها در [GitHub](https://github.com/akkisavi/rails-anything) استقبال می‌شود.

پیش از باز کردن یک pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **هرگز نتیجه‌ها را جعل نکنید.** هیچ عدد hardcode‌شده یا UI برای قابلیت‌هایی که وجود ندارند نگذارید؛ چیزهای
  ناتمام را با برچسب «planned» مشخص کنید.
- تغییر معنای gate به یک spec و یک خط در `docs/decisions.md` نیاز دارد.
- افزودن یک زبان به یک recorder، یک ورودی در registry و specها نیاز دارد: فایل
  `docs/ADDING_A_LANGUAGE.md` را در مخزن ببینید.
