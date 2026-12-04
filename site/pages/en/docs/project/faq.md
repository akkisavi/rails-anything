---
title: "FAQ"
description: "Common questions about Rails Anything."
---

# FAQ

## Does it translate my code?

No. Your coding agent writes the Ruby. Rails Anything records the original's behavior, keeps the
app running behind a Rails front door, and says when each piece matches.

## Does it change the original?

No. Everything it writes lives in `<repo>/rails/`. `--from-tests` instruments a source file while
your tests run and restores it byte for byte afterwards.

## Is it safe to run on my app?

Recording runs the original's real code. Work on a copy, with a test database (`--db-reset`).
Never point it at production data.

## Why Rails, Hotwire and daisyUI?

They are the default target stack: server-rendered HTML with Turbo and Stimulus, styled with
Tailwind and daisyUI. Your ADRs can choose otherwise.

## Where did the idea come from?

Rails Anything is inspired by [rust-anything](https://github.com/erkamyaman/rust-anything) by
Erkam Yaman, which migrates apps to Rust the same way. If you're moving code to Rust, use it.
