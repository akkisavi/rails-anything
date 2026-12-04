---
title: "Rules"
description: "आपका सुधारा हुआ behavior, जिसे आगे का हर हिस्सा मानता है।"
---

# Rules

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

जब आप port के behavior में कोई सुधार करते हैं, तो agent उसे तुरंत एक rule के रूप में जोड़ देता है। आगे का हर हिस्सा
code लिखने से पहले rules पढ़ता है, ताकि वही गलती दोबारा न हो। Rules
`rails/port/RULES.md` में रहते हैं।
