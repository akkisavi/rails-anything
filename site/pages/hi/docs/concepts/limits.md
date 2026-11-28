---
title: "यह क्या नहीं पकड़ सकता"
description: "Gate pass होना क्या साबित करता है, और क्या नहीं।"
---

# यह क्या नहीं पकड़ सकता

Pass होने का मतलब है कि Rails port हर उस case से मेल खाता है जो record किया गया था, इससे ज़्यादा कुछ नहीं।

- **बिना record हुआ behavior** जाँचा नहीं जाता। हर page, form, error path और logged-in state के लिए
  cases जोड़ें; `gate` उन `raise`/`throw` lines के नाम बताता है जिन तक कोई case नहीं पहुँचता।
- **Randomness** भाषाओं के बीच मेल नहीं खा सकती। Random value को एक argument बना दें।
- **Time** सिर्फ़ `--pin-clock` के साथ मेल खाता है।
- **Platform के फ़र्क** (errno codes, path rules) असली diffs की तरह दिख सकते हैं, जब original
  और port अलग-अलग operating systems पर चलते हैं।
- **Float summation**: CPython 3.12+ compensated summation इस्तेमाल करता है, जिसे Ruby का `Array#sum`
  bit-for-bit दोहराता नहीं है।
- **HTML** की तुलना default रूप से visible text से होती है: markup बदलने की छूट है, शब्द बदलने की नहीं।
