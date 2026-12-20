---
title: "What is Rails Anything"
description: "Migrate an app to Ruby on Rails one piece at a time, checked against the original at every step."
---

# What is Rails Anything

Rails Anything migrates an app written in TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust or Swift to **Ruby on Rails 8** with Hotwire (Turbo + Stimulus), Tailwind CSS
and daisyUI. It does it one piece at a time, and it proves every piece behaves like the original.

Your coding agent writes the Ruby. Rails Anything gives it ground truth: the original's **recorded
behavior** is the spec, not its tests and not anyone's reading of the code.

## What is Ruby on Rails?

Ruby on Rails, or Rails, is an open-source web framework written in **Ruby**. Rails is not a
language: Ruby is the language, and Rails is the set of tools for building web apps with it. David
Heinemeier Hansson released it in 2004, and it still runs apps like GitHub, Shopify and Basecamp.

Rails follows **convention over configuration**: name things the expected way and the wiring is
done for you. It ships with most of what a web app needs:

- **ActiveRecord** for the database, with migrations to change the schema;
- **controllers and views** (MVC), rendered on the server;
- **Hotwire** (Turbo + Stimulus) for pages that update without a full reload, with little
  JavaScript;
- **Active Job, Action Mailer and Action Cable** for background work, email and WebSockets.

Rails 8 adds Solid Queue, Solid Cache and Solid Cable (jobs, caching and WebSockets backed by the
database), an authentication generator, and Kamal for deploying to your own servers.

## What it does, and what it doesn't

Rails Anything does not translate code. It supplies what an agent cannot guess:

- **a plan**: `analyze` lists languages, frameworks, routes, templates and functions in waves,
  every dependency with its Rails equivalent, and the decisions to settle with you;
- **a recording**: `record` runs the original's functions on generated and given inputs, and
  `app record` saves what every HTTP request (or CLI invocation) answers, side effects included;
- **a running app**: the front door puts Rails in front of the original and proxies every route
  Rails does not own yet, so the app keeps working the whole time;
- **a verdict**: `diff` and `app replay` compare the Rails port to the recording, and a piece is
  done only when `gate` passes.

## What counts as done

Behavior, not your tests. A piece is done when `gate` passes: every recorded case matches, and the
checks for edited recordings, stubs, recorded answers pasted into the port, unrecorded error paths,
fewer tests than before, rubocop and brakeman all pass. Your own `bin/rails test` runs too.

## Where things live

Everything it writes lives in `<repo>/rails/`: the Rails app, and `rails/port/` with the plan,
decisions, glossary, rules, recorded cases and the port map. The original is never modified.

## Next

- [Quick start](/docs/introduction/quick-start)
- [The loop](/docs/concepts/the-loop)
- [Port a whole app](/docs/whole-apps/overview)
