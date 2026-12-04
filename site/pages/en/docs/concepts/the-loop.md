---
title: "The loop"
description: "How a migration moves: plan, record, front door, port, diff, gate, lift."
---

# The loop

The original stays the source of truth. A migration moves through the same steps for every
piece, and `rails-anything go` tells you (or your agent) which one is next.

1. **Plan**: `analyze` writes `rails/port/PLAN.md` with the waves and the decisions. You settle
   the decisions; they are written to `rails/port/DECISIONS.md` as ADRs.
2. **Record**: `app record` captures what the whole app answers; `record` captures what single
   functions return, raise and print.
3. **Front door**: `app front-door` puts Rails in front of the original. Every route Rails does not
   own yet is proxied to the original, so the app keeps running.
4. **Port**: your agent ports one route or unit at a time: `bridge` makes the Ruby skeleton, the
   agent writes the Ruby.
5. **Verify**: `diff` (units) and `app replay` (routes) compare the port to the recording.
6. **Gate**: a piece is done when `gate` passes.
7. **Lift**: when nothing falls back to the original, `app lift` removes the proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Each run moves to the next stage and writes the next task to `rails/port/TASK.md`. The first run
analyzes and stops for your decisions; `go` waits until `DECISIONS.md` has at least one ADR.

## Waves

`analyze` orders the work in waves, lowest first, so a route's models and services are Ruby before
its controller:

| Wave | What moves |
|---|---|
| 1 | Models |
| 2 | Business logic |
| 3 | Routes and controllers |
| 4 | Views |
| 5 | Jobs and mailers |
| 6 | Lift |

Units in one wave do not depend on each other, so a wave can be ported in parallel.
