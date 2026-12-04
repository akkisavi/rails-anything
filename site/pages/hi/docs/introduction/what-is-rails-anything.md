---
title: "Rails Anything क्या है"
description: "किसी app को एक-एक हिस्सा करके Ruby on Rails पर migrate करें, और हर कदम पर original से मिलाकर जाँचें।"
---

# Rails Anything क्या है

Rails Anything TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust या Swift
में लिखे app को Hotwire (Turbo + Stimulus), Tailwind CSS और daisyUI के साथ **Ruby on Rails 8** पर
migrate करता है। यह काम एक बार में एक हिस्सा करके होता है, और हर हिस्से के लिए यह साबित करता है कि वह original जैसा ही चलता है।

Ruby आपका coding agent लिखता है। Rails Anything उसे ground truth देता है: original का **recorded
behavior** ही spec है, न उसके tests, न किसी का code पढ़कर लगाया गया अंदाज़ा।

## यह क्या करता है, और क्या नहीं

Rails Anything code translate नहीं करता। यह वह देता है जिसका अंदाज़ा agent खुद नहीं लगा सकता:

- **एक plan**: `analyze` भाषाओं, frameworks, routes, templates और functions को waves में list करता है,
  हर dependency को उसके Rails equivalent के साथ, और वे फ़ैसले जो आपके साथ तय करने हैं;
- **एक recording**: `record` original के functions को generated और दिए गए inputs पर चलाता है, और
  `app record` सेव करता है कि हर HTTP request (या CLI invocation) क्या जवाब देती है, side effects समेत;
- **एक चलता हुआ app**: front door Rails को original के आगे रखता है और हर वह route proxy करता है
  जो अभी Rails के पास नहीं है, ताकि app पूरे समय चलता रहे;
- **एक फ़ैसला**: `diff` और `app replay` Rails port की तुलना recording से करते हैं, और कोई हिस्सा
  तभी पूरा माना जाता है जब `gate` pass हो।

## "पूरा" किसे कहते हैं

Behavior को, आपके tests को नहीं। कोई हिस्सा तब पूरा है जब `gate` pass हो: हर recorded case मेल खाए, और
edited recordings, stubs, port में paste किए गए recorded जवाब, बिना record हुए error paths,
पहले से कम tests, rubocop और brakeman की सभी जाँचें pass हों। आपका अपना `bin/rails test` भी चलता है।

## चीज़ें कहाँ रहती हैं

यह जो कुछ भी लिखता है, वह `<repo>/rails/` में रहता है: Rails app, और `rails/port/` जिसमें plan,
फ़ैसले, glossary, rules, recorded cases और port map होते हैं। Original को कभी बदला नहीं जाता।

## आगे

- [Quick start](/hi/docs/introduction/quick-start)
- [Loop](/hi/docs/concepts/the-loop)
- [पूरा app port करें](/hi/docs/whole-apps/overview)
