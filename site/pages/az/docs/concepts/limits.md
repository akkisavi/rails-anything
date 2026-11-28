---
title: "Nəyi tuta bilmir"
description: "Gate-dən keçmək nəyi sübut edir və nəyi sübut etmir."
---

# Nəyi tuta bilmir

Keçmək o deməkdir ki, Rails portu qeydə alınmış hər hala uyğundur, artıq heç nə.

- **Qeydə alınmamış davranış** yoxlanılmır. Hər səhifə, forma, xəta yolu və daxil olunmuş
  vəziyyət üçün hallar əlavə edin; `gate` heç bir halın çatmadığı `raise`/`throw` sətirlərini
  göstərir.
- **Təsadüfilik** dillər arasında uyğun gələ bilməz. Təsadüfi dəyəri arqumentə çevirin.
- **Vaxt** yalnız `--pin-clock` ilə uyğun gəlir.
- **Platforma fərqləri** (errno kodları, yol qaydaları) orijinal və port fərqli əməliyyat
  sistemlərində işlədikdə real fərqlər kimi görünə bilər.
- **Float cəmlənməsi**: CPython 3.12+ kompensasiyalı cəmləmədən istifadə edir, Ruby-nin
  `Array#sum` metodu isə bunu bit-bit təkrarlamır.
- **HTML** standart olaraq görünən mətnə görə müqayisə olunur: markup dəyişiklikləri sərbəstdir,
  ifadələr isə yox.
