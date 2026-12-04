---
title: "Diff, known diffs və drift"
description: "Qeydə alınmış halları Ruby portuna qarşı təkrar oynadın."
---

# Diff, known diffs və drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` qeydə alınmış hər halı Ruby portuna qarşı təkrar oynadır. Nəticə **N/N** olmalıdır. O,
uyğunsuzluqları qruplaşdırır və hər birinin ilk dəfə harada fərqləndiyini göstərir. Uyğunsuzluq
davranış fərqidir: qeydi yox, portu düzəldin.

## Dəyərlər necə müqayisə olunur

- Xəta ailələri dillər arasında uyğunlaşdırılır: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; adi `Error` / `RuntimeException` -> `RuntimeError`.
- Mesajlar yalnız `diff --messages` ilə müqayisə olunur.
- Ədədlər öz tipini saxlayır: `diff` `1` ilə `1.0`-ı fərqləndirir.

## Stalled

Porta ardıcıl üç dəyişiklik heç bir uyğun hal qazandırmadıqda, `diff` portun **stalled**
(ilişib qalmış) olduğunu bildirir. Redaktəni dayandırın, qalan uyğunsuzluqları istifadəçiyə
göstərin və soruşun: çatışmayan qaydanı onlar bilə bilər.

## Known diffs

Port davranışı, xətalar daxil, saxlayır. Məlum xətanı olduğu kimi portlayın; onu `gate` keçdikdən
sonra ayrıca dəyişiklikdə düzəldin, dəyişdirdiyi hər halı `rails/port/known-diffs.jsonl` faylına
(`{"unit", "args", "actual", "reason"}`) yazaraq və istifadəçinin razılığı ilə.

## Drift

```sh
rails-anything drift <repo>
```

Orijinal dəyişməyə davam edir? `drift` orijinalı qeydə alınmış hər unit halı və HTTP/CLI halı
üzrə yenidən işə salır və indi fərqli cavab verənləri, üstəlik heç bir halın qeydə almadığı
route-ları siyahıya alır. Drift olan hər unit üçün yenidən `record`, sonra `diff` işə salın: yeni
uyğunsuzluqlar upstream-də dəyişənlərdir.
