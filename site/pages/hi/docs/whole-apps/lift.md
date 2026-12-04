---
title: "Lift और cut-over"
description: "जब कुछ भी fall back न करे तो proxy हटाएँ, फिर cut-over करें।"
---

# Lift और cut-over

जब fallback rate 0 हो और हर unit `gate` pass करे:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

जो बचता है, वह एक शुद्ध Rails app है।

## Lift के बाद

Rails app को अब original के structure की नकल करने की ज़रूरत नहीं है। इसके बाद एक reshape pass (RESTful
resources, concerns, form objects, जहाँ original polling करता था वहाँ Turbo Streams) किया जा सकता है, एक बार में एक बदलाव,
और हर बदलाव के बाद replay pass होना चाहिए।

## Cut-over

Cut-over का फ़ैसला आप करते हैं। जब तक original पर काम चल रहा है, CI में `app replay`, `bin/rails test` और `drift`
चलाते रहें। जो steps सिर्फ़ आप कर सकते हैं (DNS, secrets, production deploy,
original को retire करना), उनके लिए agent `rails/port/cutover.sh` लिखता है: एक interactive script जो
एक बार में एक step करवाती है और हर step पर वापस लौटने का रास्ता देती है।
