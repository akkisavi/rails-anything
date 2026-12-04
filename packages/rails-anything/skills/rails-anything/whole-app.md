# Whole app to a pure Rails app

The goal: a standalone Rails 8 app (Hotwire, Tailwind, daisyUI) that does what the original does,
with the original kept only as reference. The app stays runnable at every step: a Rails **front
door** owns the entry point early and proxies whatever is not ported yet to the original, routes
move to Rails one at a time, and the **lift** at the end removes the proxy. The user makes the
decisions; you find the facts.

Everything for the port lives in `<repo>/rails/`: the Rails app itself, and `rails/port/` with
`PLAN.md`, `plan.json`, `MAP.md`, `DECISIONS.md`, `GLOSSARY.md`, `HANDOFF.md`, `RULES.md`,
`research/`, `cases/` (unit recordings), `app-cases/` (HTTP recordings) and `TASK.md`.

## The map

A whole-app port outlasts one session, so `rails/port/MAP.md` carries it between sessions: the
goal, an index of the ADRs, every route and unit of the plan with its state (`open`,
`claimed by <session> <date>`, `done`), open questions, and what is out of scope. It points to
the other files and never copies them.

A session **claims** one route or unit before it starts, ports it, and marks it `done` with its
gate and replay results. A new session starts by reading `MAP.md`, then `HANDOFF.md`.
`rails-anything app status <repo> --write` generates `rails/port/PORT_MAP.md` from what is measured
(fallback rate, wired routes, unit gates); check `MAP.md` against it at every checkpoint.

## 1. Grill the user

Interview the user until every decision the port depends on is settled. Map them as a **design
tree**: each decision branches into the ones that hang off it. Ask in **rounds**: a round is every
decision whose prerequisites are settled. Number each question, give your recommended answer,
and word it so "yes" accepts it:

```
❓ **Q1** - **<title>**: <question, with the choices>

➡️ <recommended answer>
```

Facts are yours, never the user's: run `analyze`, read the code, run the app, send subagents.
`analyze` lists the seed decisions with recommendations; grow the tree from the answers:

- **Shape and scope**: which entry points, every feature or drop dead ones, admin areas, APIs used
  by mobile clients.
- **Frontend**: rebuild every page as ERB + Turbo + Stimulus + daisyUI (default); which daisyUI
  theme(s); keep the same information architecture and flows; what may change visually.
- **Equivalence bar**: JSON exact (default); HTML by visible text (default `--mode text`: every line
  of the original's text must appear in the Rails page; markup and added chrome are free), status
  and redirects only (`--mode status`), or exact text (`--mode exact`).
- **Data**: the same database and tables first (models with `self.table_name`, `self.primary_key`,
  `attribute` types matching the existing columns) or a new schema with a data migration.
  Never let Rails migrations alter the original's tables before the cut-over.
- **Auth and sessions**: password hash format (bcrypt carries over; others need a re-hash on
  login), session cookies and API tokens that must keep working.
- **Compatibility**: URLs, JSON field names (camelCase stays camelCase), status codes, env vars,
  file uploads, webhooks and emails that must stay the same.
- **Dependencies**: a gem for every library the plan lists with `rails: null`.
- **Background work and realtime**: Active Job on Solid Queue; Action Cable / Turbo Streams for
  sockets.
- **Checkpoints**: when you stop for the go-ahead (default: after the front door, after each wave).
- **Cutover**: deploy target (Kamal, Render, Heroku, a VPS), and the switch plan.

Write every decision to `rails/port/DECISIONS.md` as a short ADR, numbered in order and never
renumbered (`go` waits until there is one):

```
## ADR-003: HTML pages compared by visible text
Status: accepted (2026-11-28)
Context: the views are rebuilt with daisyUI; markup cannot match.
Decision: app replay --mode text; JSON stays exact.
Consequences: copy changes need a new ADR and a re-record.
```

Start `rails/port/GLOSSARY.md`: each domain term, its meaning, and its Ruby name (model, service,
route, Stimulus controller).

## 2. Research, in the background

For each dependency with no Rails equivalent and each `high` risk, send a background subagent to
research it against **primary sources** only (the library's own docs and code, the gem's
repository and docs, the Rails guides). Each writes `rails/port/research/<topic>.md`, citing the
source of every claim and listing the semantic traps. Read it before porting any unit it covers.

## 3. Record the whole app

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

The start command reads `PORT` or uses `{port}` (`--port` if it is fixed). GET routes without
parameters are discovered from the code; everything else comes from `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` per line). Collect: the app's tests, docs and curl
examples, each page and form, logged-in and logged-out requests (put the session cookie or bearer
token in `headers`), and the error paths (bad input, missing records, forbidden, validation
failures). Every GET runs twice: values that change between runs become `[..]` wildcards. Ask the
user about each one: is the order part of the contract?

**Side effects.** If the app calls other APIs, sends email or writes a database, record those too,
or a port that forgets to charge the card or send the receipt would pass:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` points the app's own setting at a local stand-in: `http` (a URL that
records every call and answers 200 `{}`, or what `rails/port/app-cases/effect-replies.json`
says: `[{"method", "path", "status", "body"}]`), `smtp` (an `smtp://host:port` URL), `smtp_host`
and `smtp_port`. Find the variable names in the app's config; ask the user when it hardcodes a
URL. `--db-dump` runs after every non-GET request and its rows are part of the case. Replay sets
the same variables for the Rails app, so Rails must read them too: the payment client's base URL
from the same env var, Action Mailer's `smtp_settings` from `SMTP_HOST`/`SMTP_PORT` (with
`delivery_method :smtp` in development), and the same database the dump reads.

**CLI apps.** For a command-line tool there is no server: list invocations in
`rails/port/app-cases/cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`: every command and
flag, `--help`, bad input, each error exit code) and record with
`rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py`
(or `rails-anything go --cli -- python tool.py`). Each invocation runs twice in a throwaway copy of
the repo; exit code, stdout, stderr and the files it writes are the case. The front door is
`rails/bin/<name>`: a command wired with `app wire <repo> <unit> --command <name>` (`*` for the
default) runs `Cli::<Unit>.call(argv)` from `rails/app/cli/<unit>.rb` inside the Rails app and
returns the exit code; every other invocation execs the original.

## 4. Build the front door

```sh
rails-anything app front-door <repo>    # rails new rails --css=tailwind --javascript=importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

It creates the Rails app in `rails/`, adds daisyUI to `app/assets/tailwind/application.css`, and
installs `lib/rails_anything/front_door.rb`: a Rack middleware that proxies every request not listed
in `config/rails_anything.yml` to the original (`RAILS_ANYTHING_ORIGINAL_URL`). Replay starts both
apps for you. The **fallback rate** is the share of recorded cases the original still answers; it
only goes down.

Set up the layout once: `app/views/layouts/application.html.erb` with a daisyUI `navbar`, the
original's navigation, flash messages as `alert`s, and `<html data-theme="...">` from the ADR.

## 5. Port route by route

Follow the waves, lowest first: a route's models and services are Ruby before its controller.
For each route (`go` names the next one):

1. Claim it in `MAP.md`; run `rails-anything rules <repo>`.
2. Port the units it calls with SKILL.md steps 2-4 (`bridge`, `record`, write, `diff`, `gate`).
3. Model: an ActiveRecord model on the same table (wave 1). Validations from the original's
   checks; associations from its joins; scopes from its repeated queries.
4. Controller action + route in `config/routes.rb` with the **same path, params, status codes,
   redirects and JSON shape** (`render json:` with the original's keys; `head :no_content`
   where it returns 204).
5. View (HTML routes): ERB + Turbo + Stimulus + daisyUI per [frontend.md](frontend.md).
6. `rails-anything app wire <repo> <unit-name> --route "GET /products/:id"` (one per method and
   path; `ANY /admin/*` for a prefix). Kill switch: `RAILS_ANYTHING_UNIT_<NAME>=original`.
7. `rails-anything app replay <repo>`: 100% again and a lower fallback rate. When red, fix one case
   at a time: `rails-anything app replay <repo> --case <name>`: read its difference, form one
   hypothesis, change the Rails code, rerun until green, then the full replay.
8. Add a Minitest controller or system test, mark the route `done` in `MAP.md`.

Units in one wave do not depend on each other, so a wave can go **in parallel**: give each unit
to its own subagent with the unit id, its claim, and the files to read (`DECISIONS.md`,
`GLOSSARY.md`, the unit's research). You wire routes one at a time and replay after each. Turn
every mistake a subagent made into a rule (`rules --add`), an ADR, or a test.

Translate faithfully first, then make it idiomatic Rails once `replay` passes, and replay again.

Stop at the checkpoints from `DECISIONS.md`: report routes and units done, gate and replay
results, the fallback rate and what is left. Write `rails/port/HANDOFF.md` for a fresh session
(where the port stands, what is in progress or broken, links to MAP.md, the ADRs that matter now
and the last replay report). Point to files; copy nothing.

## 6. Lift to a pure Rails app

When the fallback rate is 0 and every unit passes `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

## 7. Prove it, then cut over

Run `rails-anything app replay <repo>` and `bin/rails test` in CI, plus `rails-anything drift <repo>`
while the original is still developed. In GitHub Actions, the bundled action runs the gate on
every pull request:

```yaml
- uses: <owner>/<repo>/packages/rails-anything@master   # or the published copy
  with:
    app: "true"
``` A mismatch is a bug in the
port, never in the cases: change a case only with the user's approval, recorded in an ADR.

After the lift the Rails app no longer has to mirror the original's structure. Offer a reshape
pass (RESTful resources, concerns, form objects, Turbo Streams where the original polled, view
components for repeated daisyUI markup), one change at a time with replay passing after each.

Report: replay results, gate results, known behavior differences. The user decides the
cut-over. Do every step you can; for the ones only the user can do (DNS, secrets, production
deploy, retiring the original), write `rails/port/cutover.sh`: an interactive script that walks
them through one step at a time, checks what it can (the health route `/up` answers), and offers
the way back at each step. Leave the original in place until they say otherwise.
