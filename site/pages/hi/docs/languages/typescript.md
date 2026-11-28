---
title: "TypeScript और JavaScript से Ruby"
description: "TypeScript और JavaScript के constructs Ruby और Rails पर कैसे map होते हैं, और वे traps जिनसे recorded cases अलग निकलते हैं।"
---

# TypeScript और JavaScript से Ruby

Recorder: Node adapter (modules import किए जाते हैं; TypeScript पहले transpile होता है)। Frameworks:
Express, Fastify, Koa, NestJS routes को `analyze` ढूँढ लेता है; React/Vue/Angular/Svelte/Next.js pages
ERB views बनते हैं (frontend.md पढ़ें)।

## Constructs

- **Errors**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`;
  `RangeError` -> `RangeError` (या ArgumentError); custom `class X extends Error` ->
  `class X < StandardError`। Rejected promise एक raise है।
- **null / undefined** -> `nil`। `undefined` रखने वाली object key `JSON.stringify` से गायब हो जाती है;
  Rails के `render json:` में `nil` values `null` के रूप में बनी रहती हैं। जहाँ original undefined keys के
  गायब होने पर निर्भर था, वहाँ `compact` इस्तेमाल करें।
- **Numbers**: सिर्फ़ एक `number` type। Recordings में integral results ints के रूप में आते हैं; fractional वाले
  floats के रूप में। `Number.isInteger(5.0)` true है। जहाँ recording ints दिखाए, वहाँ `Integer` लौटाएँ।
- **Truthiness**: JS में `0`, `""`, `NaN`, `null`, `undefined` false हैं; Ruby में सिर्फ़ `nil`/`false`।
  `x || default` -> strings के लिए `x.presence || default`, numbers के लिए explicit zero checks। `??` ->
  `x.nil? ? default : x`।
- **Arrays**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`।
  बिना comparator के `arr.sort()` **strings की तरह** sort करता है (`[10, 9, 1].sort() == [1, 10, 9]`): इसे
  `sort_by(&:to_s)` के रूप में port करें। `sort((a, b) => a - b)` -> `sort`।
- **Objects** insertion order रखते हैं, सिवाय integer जैसी keys के, जिन्हें JS ascending order में सबसे पहले
  रखता है। Spread `{...a, ...b}` -> `a.merge(b)`। Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`।
- **Strings**: `length` और indexes UTF-16 code units गिनते हैं: एक emoji 2 होता है। Ruby code points गिनता है।
  जहाँ emoji या astral characters किसी length, slice या index तक पहुँचते हैं, recorded cases उसे दिखाएँगे;
  length की बराबरी के लिए `s.encode("UTF-16LE").bytesize / 2` इस्तेमाल करें। `substring` उल्टे arguments को अदल-बदल देता है;
  `slice` negatives लेता है। `toUpperCase` `upcase` की तरह locale-free है।
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` ->
  `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (दोनों में 302);
  middleware -> `before_action` / Rack middleware; `express.static` -> `public/`।
- **Async**: `await` chains साधारण sequential calls बन जाती हैं; I/O पर `Promise.all` -> sequential, या
  threads सिर्फ़ तब जब कोई ADR कहे कि latency मायने रखती है।
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord models; Mongo documents के लिए
  schema का फ़ैसला (ADR) या mongoid gem चाहिए।

## Traps

- **Rounding**: `Math.round(-2.5) == -2` (half, +infinity की ओर); Ruby में `-2.5.round == -3`।
  `(x + 0.5).floor` इस्तेमाल करें। `toFixed(2)` binary value को round करता है: `(1.005).toFixed(2) == "1.00"`; Ruby में
  `format("%.2f", 1.005) == "1.00"` भी, पर `1.005.round(2) == 1.01`: `format` इस्तेमाल करें।
- **Integer division**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` floor करता है, `Math.trunc` truncate करता है
  (negative numbers में फ़र्क आता है)। `%` dividend का sign लेता है (`-7 % 2 == -1`); Ruby
  divisor का (`1`): `remainder` इस्तेमाल करें।
- **Regex**: `u` flag के बिना `\w` ASCII है (Ruby जैसा)। `.test()` के साथ `/g` calls के बीच `lastIndex`
  state रखता है: यह bug सिर्फ़ तब port करें जब record हुआ हो।
- **Dates**: `new Date(y, m, d)` में months 0 से शुरू होते हैं; date-only string का `Date.parse` UTC होता है।
- **parseInt("12px") == 12**; Ruby का `Integer("12px")` raise करता है: `"12px".to_i` इस्तेमाल करें (पर जहाँ `parseInt`
  `NaN` लौटाता है, वहाँ `to_i` 0 लौटाता है)।
- **`==` coercion** (`"1" == 1`): जहाँ कोई recorded case इस coercion पर निर्भर हो, वहाँ इसे explicitly port करें।
