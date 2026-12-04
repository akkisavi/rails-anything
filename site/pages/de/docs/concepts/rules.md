---
title: "Regeln"
description: "Verhalten, das du korrigiert hast, und das jedes spätere Teilstück beibehält."
---

# Regeln

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Wenn du korrigierst, wie sich der Port verhält, legt der Agent das sofort als Regel an. Jedes
spätere Teilstück liest die Regeln, bevor es Code schreibt, damit derselbe Fehler nicht zweimal
passiert. Die Regeln liegen in `rails/port/RULES.md`.
