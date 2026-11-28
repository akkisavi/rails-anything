---
title: "TypeScript ve JavaScript'ten Ruby'ye"
description: "TypeScript ve JavaScript yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# TypeScript ve JavaScript'ten Ruby'ye

Recorder: Node adapter'ı (modüller import edilir; TypeScript önce transpile edilir). Framework'ler:
Express, Fastify, Koa ve NestJS route'larını `analyze` bulur; React/Vue/Angular/Svelte/Next.js
sayfaları ERB view'larına dönüşür (frontend.md dosyasını oku).

## Yapılar

- **Hatalar**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (ya da ArgumentError); özel `class X extends Error` ->
  `class X < StandardError`. Reject edilen bir promise bir raise'dir.
- **null / undefined** -> `nil`. `undefined` tutan bir obje anahtarı `JSON.stringify` çıktısından
  kaybolur; `nil` değerler Rails'in `render json:` çıktısında `null` olarak kalır. Orijinalin
  undefined anahtarların kaybolmasına dayandığı yerlerde `compact` kullan.
- **Sayılar**: tek bir `number` tipi vardır. Tam sayı sonuçlar kayıtlarda int, kesirli olanlar float
  olarak gelir. `Number.isInteger(5.0)` true döner. Kaydın int gösterdiği yerlerde `Integer` döndür.
- **Truthiness**: JS'te `0`, `""`, `NaN`, `null`, `undefined` false'tur; Ruby'de yalnızca
  `nil`/`false`. String'ler için `x || default` -> `x.presence || default`, sayılar için açık sıfır
  kontrolleri. `??` -> `x.nil? ? default : x`.
- **Diziler**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  Comparator'sız `arr.sort()` **string olarak** sıralar (`[10, 9, 1].sort() == [1, 10, 9]`): bunu
  `sort_by(&:to_s)` olarak port et. `sort((a, b) => a - b)` -> `sort`.
- **Objeler** ekleme sırasını korur; ancak tam sayıya benzeyen anahtarlar hariç, JS bunları artan
  sırayla en başa koyar. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` ->
  `a&.dig(:b)` / `&.`.
- **String'ler**: `length` ve indeksler UTF-16 code unit'lerini sayar: bir emoji 2'dir. Ruby code
  point'leri sayar. Emoji ya da astral karakterler bir uzunluğa, slice'a ya da indekse ulaştığında
  kaydedilen vakalar bunu gösterir; uzunluk eşliği için `s.encode("UTF-16LE").bytesize / 2` kullan.
  `substring` ters verilen argümanların yerini değiştirir; `slice` negatif değer alır.
  `toUpperCase`, `upcase` gibi locale'den bağımsızdır.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (ikisinde de 302);
  middleware -> `before_action` / Rack middleware; `express.static` -> `public/`.
- **Async**: `await` zincirleri sıradan, ardışık çağrılara dönüşür; I/O üzerinde `Promise.all` ->
  ardışık çağrılar, ya da yalnızca bir ADR gecikmenin önemli olduğunu söylüyorsa thread'ler.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord model'leri; Mongo dokümanları bir
  şema kararı (ADR) ya da mongoid gem'i gerektirir.

## Tuzaklar

- **Yuvarlama**: `Math.round(-2.5) == -2` (yarım değer +sonsuza doğru); Ruby'de `-2.5.round == -3`.
  `(x + 0.5).floor` kullan. `toFixed(2)` binary değeri yuvarlar: `(1.005).toFixed(2) == "1.00"`;
  Ruby'de `format("%.2f", 1.005) == "1.00"` de öyledir, ama `1.005.round(2) == 1.01`: `format` kullan.
- **Tam sayı bölmesi**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` aşağı yuvarlar, `Math.trunc` keser
  (negatif sayılarda farklıdır). `%` bölünenin işaretini alır (`-7 % 2 == -1`); Ruby bölenin
  işaretini alır (`1`): `remainder` kullan.
- **Regex**: `u` flag'i yoksa `\w` ASCII'dir (Ruby ile aynı). `.test()` ile kullanılan `/g`,
  çağrılar arasında `lastIndex` state'ini korur: bu bug'ı yalnızca kayıtta varsa port et.
- **Tarihler**: `new Date(y, m, d)` içinde aylar 0'dan başlar; yalnızca tarih içeren bir string'in
  `Date.parse` sonucu UTC'dir.
- **parseInt("12px") == 12**; Ruby'de `Integer("12px")` hata fırlatır: `"12px".to_i` kullan (ama
  `parseInt`'in `NaN` döndürdüğü yerde `to_i` 0 döndürür).
- **`==` coercion** (`"1" == 1`): kaydedilen bir vakanın buna dayandığı yerlerde coercion'ı açıkça
  port et.
