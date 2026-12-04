---
title: "Diff, known diffs और drift"
description: "Recorded cases को Ruby port पर replay करें।"
---

# Diff, known diffs और drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` हर recorded case को Ruby port पर replay करता है। नतीजा **N/N** होना चाहिए। यह mismatches को group
करता है और बताता है कि हर एक पहली बार कहाँ अलग होता है। Mismatch का मतलब behavior में फ़र्क है: port ठीक करें,
recording को कभी नहीं।

## Values की तुलना कैसे होती है

- Error families भाषाओं के बीच map होती हैं: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; साधारण `Error` / `RuntimeException` -> `RuntimeError`।
- Messages की तुलना सिर्फ़ `diff --messages` के साथ होती है।
- Numbers अपना type रखते हैं: `diff` `1` और `1.0` में फ़र्क करता है।

## Stalled

जब port में लगातार तीन बदलावों से एक भी नया case मेल नहीं खाता, तो `diff` बताता है कि port
**stalled** है। Edit करना रोकें, बचे हुए mismatches user को दिखाएँ और पूछें: हो सकता है उन्हें वह
rule पता हो जो छूट रहा है।

## Known diffs

Port behavior को वैसा ही रखता है, bugs समेत। किसी known bug को जैसा है वैसा port करें; `gate` pass होने के बाद
उसे अलग change में ठीक करें, जिसमें उससे बदलने वाला हर case `rails/port/known-diffs.jsonl` में हो
(`{"unit", "args", "actual", "reason"}`) और user की हाँ हो।

## Drift

```sh
rails-anything drift <repo>
```

Original अब भी बदल रहा है? `drift` original को हर recorded unit case और HTTP/CLI case पर दोबारा चलाता है,
और list करता है कि अब क्या अलग जवाब देता है, साथ ही वे routes जिन्हें कोई case record नहीं करता। हर drifted unit
के लिए दोबारा `record` करें, फिर `diff`: नए mismatches वही हैं जो upstream में बदला है।
