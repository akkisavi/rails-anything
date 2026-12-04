---
title: "पूरा app port करें"
description: "Original app से एक standalone Rails 8 app तक, जो हर कदम पर चलता रहता है।"
---

# पूरा app port करें

लक्ष्य: एक standalone Rails 8 app (Hotwire, Tailwind, daisyUI) जो वही करे जो original करता है,
और original सिर्फ़ reference के लिए रहे। App हर कदम पर चलने लायक रहता है:

1. **Grill**: port जिस भी फ़ैसले पर टिका है, वह आपके साथ तय होता है और
   `rails/port/DECISIONS.md` में ADR के रूप में लिखा जाता है।
2. पूरे app को HTTP या CLI के ज़रिए **record** करें: [Record और replay](/hi/docs/whole-apps/record-replay)।
3. **Front door**: entry point Rails के पास होता है और जो अभी port नहीं हुआ उसे वह proxy करता है:
   [Front door और wire](/hi/docs/whole-apps/front-door)।
4. **Route दर route port करें**, सबसे निचली wave पहले, हर बार के बाद replay करते हुए।
5. जब कुछ भी fall back न करे तब **lift** करें: [Lift और cut-over](/hi/docs/whole-apps/lift)।

## फ़ैसले

- **Shape और scope**: कौन-से entry points, हर feature या बेकार वाले हटाएँ, admin areas, APIs।
- **Frontend**: हर page को ERB + Turbo + Stimulus + daisyUI में दोबारा बनाएँ (default); कौन-सी theme।
- **Equivalence bar**: JSON हूबहू (default); HTML visible text से (default), सिर्फ़ status, या हूबहू।
- **Data**: पहले वही database और tables, या data migration के साथ नया schema।
- **Auth और sessions**: password hash format, cookies और API tokens जिन्हें चलते रहना है।
- **Compatibility**: URLs, JSON field names, status codes, env vars, uploads, webhooks, emails।
- **Background काम और realtime**: Solid Queue पर Active Job; Action Cable / Turbo Streams।
- **Checkpoints और cut-over**: आपकी मंज़ूरी के लिए कब रुकना है, और deploy target।

## Map

पूरे app का port एक session से ज़्यादा चलता है, इसलिए `rails/port/MAP.md` उसे sessions के बीच आगे ले जाता है:
लक्ष्य, ADRs का index, हर route और unit उसकी state (`open`, `claimed`, `done`) के साथ, खुले
सवाल और क्या scope से बाहर है। `rails-anything app status <repo> --write` जो मापा गया है उससे
`rails/port/PORT_MAP.md` generate करता है।
