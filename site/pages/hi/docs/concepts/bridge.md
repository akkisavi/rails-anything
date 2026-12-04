---
title: "Bridge"
description: "Original के किसी एक function के लिए Ruby skeleton generate करें।"
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Units original के functions होते हैं: pricing rules, parsers, validators, formatters। `bridge`
`rails/app/services/<module>.rb` में Ruby skeleton लिखता है (module methods, या stateless service objects
के लिए एक class) और अगला task `rails/port/TASK.md` में।

`bridge` पहले से मौजूद किसी method को कभी overwrite नहीं करता।
