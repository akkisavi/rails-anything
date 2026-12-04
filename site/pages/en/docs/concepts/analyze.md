---
title: "Analyze"
description: "Plan a migration: routes, templates, functions in waves, dependencies and decisions."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` only reports. It is a plain command, so the report costs no tokens. It lists:

- languages and frameworks detected from the repository;
- routes, templates and functions, grouped in [waves](/docs/concepts/the-loop#waves), with the
  `start_here` units;
- every dependency with its Rails equivalent, and `rails: null` where there is none;
- risks per unit, at their `file:line`;
- the decisions to settle with you, each with a recommendation.

A dependency with no Rails equivalent is never hand-rolled silently: research it against
primary sources and flag it.
