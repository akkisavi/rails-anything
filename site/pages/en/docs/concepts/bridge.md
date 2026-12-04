---
title: "Bridge"
description: "Generate the Ruby skeleton for one function of the original."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Units are the original's functions: pricing rules, parsers, validators, formatters. `bridge`
writes the Ruby skeleton in `rails/app/services/<module>.rb` (module methods, or a class for
stateless service objects) and the next task in `rails/port/TASK.md`.

`bridge` never overwrites a method that already exists.
