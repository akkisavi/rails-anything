---
title: "Python ke Ruby"
description: "Bagaimana konstruksi Python dipetakan ke Ruby dan Rails, serta jebakan yang membuat case terekam berbeda."
---

# Python ke Ruby

Recorder: adapter Python (fungsi di-import dan dipanggil; kode top-level ikut berjalan).
Framework: route Flask, FastAPI, dan Django ditemukan oleh `analyze`.

## Konstruksi

- **Error**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`;
  `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; class exception milik aplikasi ->
  `class Name < StandardError` dengan nama yang sama.
- **None** -> `nil`; parameter `Optional[T]` default-nya `nil`. `x or default` berperilaku sama
  hanya jika `x` tidak pernah bernilai `0`, `""`, `[]`, atau `{}`: Python menganggapnya false, Ruby
  tidak. Gunakan `x.presence || default` atau pemeriksaan eksplisit.
- **Truthiness**: `if items:` -> `if items.any?` (atau `unless items.empty?`); `if s:` ->
  `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` ->
  `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (stabil di
  keduanya); `sum` -> `sum`.
- **String**: `len`, slicing, dan indeks menghitung code point seperti `String#length`/`[]` di Ruby;
  `s[a:b]` -> `s[a...b]`; `s[-1]` bekerja sama; f-string -> interpolasi; `str.split()` tanpa argumen
  -> `split` (keduanya menggabungkan whitespace), tetapi `split(" ")` berbeda: Python mempertahankan
  string kosong, sedangkan `split(" ")` di Ruby bergaya awk; gunakan `split(/ /, -1)`.
- **Dict** mempertahankan urutan penyisipan seperti hash di Ruby. Key string tetap string
  (`"name"`), bukan symbol, saat sampai ke JSON.
- **Class**: dataclass -> `Struct` / `Data.define` atau class biasa; `@property` -> method reader;
  `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> action controller; `request.args` -> `params`; `jsonify(x)` ->
  `render json: x`; `abort(404)` -> `head :not_found` (atau body error dari aplikasi asli); ORM
  Django -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## Jebakan

- **Pembulatan**: `round(2.5) == 2` (setengah ke genap). Di Ruby `2.5.round == 3`. Gunakan
  `round(half: :even)`. `round(x, 2)` juga membulatkan setengah ke genap pada nilai binernya:
  `round(2.675, 2) == 2.67`.
- **Pembagian**: `/` selalu mengembalikan float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); di Ruby
  `7 / 2 == 3`. Gunakan `fdiv` atau `/ 2.0`. `//` membulatkan ke bawah: `-7 // 2 == -4` seperti
  `-7 / 2` di Ruby.
- **Modulo** mengikuti tanda pembagi di kedua bahasa (`-7 % 2 == 1`): sama.
- **Int vs float**: `diff` membedakan `2` dari `2.0`; fungsi yang mengembalikan `x / 2` mengembalikan
  float bahkan untuk `x` genap.
- **Big int** tidak pernah overflow di kedua bahasa: sama.
- **`str.isalpha`/`isdigit`** sadar Unicode; `/[[:alpha:]]/` di Ruby juga, `/[a-z]/` tidak.
- **Regex**: `\w`, `\d` di Python cocok dengan huruf dan angka Unicode; di Ruby hanya ASCII. Gunakan
  `\p{Word}` / `\p{Nd}` atau `[[:alnum:]_]` jika aplikasi asli menerima teks non-ASCII. `re.match`
  hanya mengunci di awal (`\A` di Ruby); `re.fullmatch` -> `\A...\z`.
- **Mengurutkan tipe campuran** memicu `TypeError` di Python; Ruby memicu `ArgumentError`.
- **Argumen default yang mutable** (`def f(x=[])`) berbagi state antar pemanggilan; port bug ini
  hanya jika ada case terekam yang menunjukkannya.
- **Jam dan nilai acak**: pin keduanya (kirim waktu sebagai input), atau tanyakan ke pengguna soal
  wildcard.
