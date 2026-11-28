---
title: "What it can't catch"
description: "What passing the gate proves, and what it does not."
---

# What it can't catch

Passing means the Rails port matches every case that was recorded, nothing more.

- **Unrecorded behavior** is unchecked. Add cases for each page, form, error path and logged-in
  state; `gate` names `raise`/`throw` lines no case reaches.
- **Randomness** cannot match across languages. Make the random value an argument.
- **Time** matches only with `--pin-clock`.
- **Platform differences** (errno codes, path rules) can show up as real diffs when the original
  and the port run on different operating systems.
- **Float summation**: CPython 3.12+ uses compensated summation, which Ruby's `Array#sum` does not
  reproduce bit for bit.
- **HTML** is compared by visible text by default: markup changes are free, wording is not.
