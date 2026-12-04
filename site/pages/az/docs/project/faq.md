---
title: "Tez-tez verilən suallar"
description: "Rails Anything haqqında ümumi suallar."
---

# Tez-tez verilən suallar

## Kodumu tərcümə edirmi?

Xeyr. Ruby kodunu sizin kod agentiniz yazır. Rails Anything orijinalın davranışını qeydə alır, tətbiqi Rails front door arxasında işlək saxlayır və hər hissənin nə vaxt uyğun gəldiyini bildirir.

## Orijinalı dəyişirmi?

Xeyr. Yazdığı hər şey `<repo>/rails/` daxilindədir. `--from-tests` testləriniz işləyərkən mənbə faylına müşahidə kodu əlavə edir və sonra onu bayt-bayt bərpa edir.

## Tətbiqimdə işlətmək təhlükəsizdirmi?

Qeyd orijinalın real kodunu işlədir. Test verilənlər bazası ilə (`--db-reset`) surət üzərində işləyin. Onu heç vaxt istehsal məlumatlarına yönəltməyin.

## Niyə Rails, Hotwire və daisyUI?

Bunlar standart hədəf texnologiyalardır: Turbo və Stimulus ilə serverdə yaradılan, Tailwind və daisyUI ilə tərtib edilən HTML. ADR-ləriniz başqa seçim müəyyən edə bilər.

## İdeya haradan yaranıb?

Rails Anything, tətbiqləri eyni üsulla Rust-a köçürən Erkam Yamanın [rust-anything](https://github.com/erkamyaman/rust-anything) layihəsindən ilhamlanıb. Kodunuzu Rust-a köçürürsünüzsə, ondan istifadə edin.
